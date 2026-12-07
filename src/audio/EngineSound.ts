/**
 * Ronco de motor 4 cilindros sintetizado com Web Audio API (sem arquivos de áudio).
 *
 * Cadeia: [osciladores harmônicos + ruído de admissão] -> waveshaper (aspereza)
 *         -> lowpass (abre com o acelerador) -> compressor -> volume master.
 *
 * A frequência fundamental de disparo de um 4 cilindros 4 tempos é rpm/60 * 2.
 * O AudioContext só é criado após um gesto do usuário (política de autoplay).
 */
import { IDLE_RPM, REDLINE_RPM } from '@/state/driveStore';

function makeDistortion(amount: number) {
  const n = 2048;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

export class EngineSound {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private filter!: BiquadFilterNode;
  private oscs: { osc: OscillatorNode; gain: GainNode; mult: number }[] = [];
  private noiseGain!: GainNode;
  private noiseFilter!: BiquadFilterNode;
  private shiftGain!: GainNode;
  private volume = 0.6;
  private enabled = false;
  private listeners = new Set<() => void>();
  private snapshot = { enabled: false, volume: 0.6 };

  get isEnabled() {
    return this.enabled;
  }

  /** Para useSyncExternalStore: vários controles (botão, volume) ficam sincronizados */
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getSnapshot = () => this.snapshot;
  private emit() {
    this.snapshot = { enabled: this.enabled, volume: this.volume };
    this.listeners.forEach((l) => l());
  }

  /** Precisa ser chamado dentro de um handler de clique/toque. */
  async enable() {
    if (!this.ctx) this.build();
    if (this.ctx!.state === 'suspended') await this.ctx!.resume();
    this.enabled = true;
    this.applyVolume();
    this.emit();
  }

  disable() {
    this.enabled = false;
    this.applyVolume();
    this.emit();
  }

  async toggle() {
    if (this.enabled) this.disable();
    else await this.enable();
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    this.applyVolume();
    this.emit();
  }

  private applyVolume() {
    if (!this.ctx) return;
    const target = this.enabled ? this.volume * 0.55 : 0;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  private build() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.Q.value = 1.4;
    this.filter.frequency.value = 600;

    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDistortion(40);
    shaper.oversample = '2x';

    const mix = ctx.createGain();
    mix.gain.value = 0.5;

    // Harmônicos do disparo: fundamental, meia ordem (irregularidade) e superiores
    const partials: [OscillatorType, number, number][] = [
      ['sawtooth', 1, 0.55],
      ['square', 0.5, 0.25],
      ['sawtooth', 2, 0.28],
      ['triangle', 3, 0.16],
      ['sine', 0.25, 0.35], // grave/sub
    ];
    for (const [type, mult, g] of partials) {
      const osc = ctx.createOscillator();
      osc.type = type;
      const gain = ctx.createGain();
      gain.gain.value = g;
      osc.connect(gain).connect(mix);
      osc.start();
      this.oscs.push({ osc, gain, mult });
    }

    // Ruído de admissão/escape
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    this.noiseFilter = ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.Q.value = 0.8;
    this.noiseGain = ctx.createGain();
    this.noiseGain.gain.value = 0.02;
    noise.connect(this.noiseFilter).connect(this.noiseGain).connect(mix);
    noise.start();

    // "Pop" curto na troca de marcha
    this.shiftGain = ctx.createGain();
    this.shiftGain.gain.value = 0;
    const pop = ctx.createBufferSource();
    pop.buffer = buf;
    pop.loop = true;
    const popFilter = ctx.createBiquadFilter();
    popFilter.type = 'lowpass';
    popFilter.frequency.value = 900;
    pop.connect(popFilter).connect(this.shiftGain).connect(this.master);
    pop.start();

    mix.connect(shaper).connect(this.filter).connect(comp).connect(this.master);
    this.master.connect(ctx.destination);
  }

  /** Atualiza a partir do estado de condução (chamar a cada frame). */
  update(rpm: number, throttle: number, shiftKick: number) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const now = ctx.currentTime;
    // Leve instabilidade em marcha lenta
    const wobble = rpm < IDLE_RPM + 150 ? Math.sin(now * 9) * 12 + Math.sin(now * 23) * 6 : 0;
    const fire = ((rpm + wobble) / 60) * 2; // Hz
    for (const { osc, mult } of this.oscs) {
      osc.frequency.setTargetAtTime(fire * mult, now, 0.025);
    }
    const load = 0.35 + throttle * 0.65;
    const rpmNorm = (rpm - IDLE_RPM) / (REDLINE_RPM - IDLE_RPM);
    this.filter.frequency.setTargetAtTime(380 + rpmNorm * 2600 * load + throttle * 500, now, 0.04);
    this.noiseFilter.frequency.setTargetAtTime(500 + rpmNorm * 3000, now, 0.05);
    this.noiseGain.gain.setTargetAtTime(0.015 + throttle * 0.06 * (0.4 + rpmNorm), now, 0.05);
    this.shiftGain.gain.setTargetAtTime(shiftKick > 0.75 ? 0.35 : 0, now, 0.01);
  }

  dispose() {
    this.oscs.forEach(({ osc }) => osc.stop());
    this.ctx?.close();
    this.ctx = null;
    this.oscs = [];
  }
}

/** Instância única compartilhada pela página */
export const engineSound = new EngineSound();
