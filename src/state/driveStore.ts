/**
 * Estado da "condução" compartilhado entre HUD (DOM), cena 3D e áudio.
 * Valores por quadro ficam num objeto mutável (sem re-render a cada frame);
 * a UI que precisa reagir usa `useDriveSnapshot`, limitado a ~30 fps.
 */
import { useEffect, useState } from 'react';

export const MAX_SPEED = 240; // km/h
export const IDLE_RPM = 850;
export const REDLINE_RPM = 6800;

// Relação km/h por 1000 rpm em cada marcha (aprox. de um 1.5 aspirado)
const GEAR_KMH_PER_1000 = [0, 7.5, 13.5, 20, 27, 34, 40];
const SHIFT_UP_RPM = 6300;
const SHIFT_DOWN_RPM = 2200;

export interface DriveState {
  throttle: number; // 0..1 alvo (input)
  throttleSmoothed: number; // 0..1
  speed: number; // km/h
  rpm: number;
  gear: number; // 1..6 (0 = neutro parado)
  shiftKick: number; // 0..1 pulso visual/sonoro na troca
}

/**
 * Entradas de aceleração:
 *  - hold:   botão "Segure para acelerar" / tecla Espaço (0 ou 1)
 *  - scroll: impulso gerado pela rolagem da página (decai sozinho)
 */
export const input = { hold: 0, scroll: 0 };

/** Soma um impulso de aceleração proporcional à distância rolada (px). */
export function addScrollImpulse(px: number) {
  input.scroll = Math.min(1, input.scroll + Math.abs(px) / 520);
}

export const drive: DriveState = {
  throttle: 0,
  throttleSmoothed: 0,
  speed: 0,
  rpm: IDLE_RPM,
  gear: 0,
  shiftKick: 0,
};

/** Integra a física simplificada. Chamado uma vez por frame (ver useDriveLoop). */
export function stepDrive(dt: number) {
  const d = drive;
  dt = Math.min(dt, 0.05);

  input.scroll = Math.max(0, input.scroll - dt * 1.1);
  d.throttle = Math.max(input.hold, input.scroll);
  d.throttleSmoothed += (d.throttle - d.throttleSmoothed) * Math.min(1, dt * 8);
  const t = d.throttleSmoothed;

  if (d.gear === 0 && t > 0.05) d.gear = 1;

  // Aceleração cai com a marcha e com a velocidade (arrasto)
  const gearFactor = d.gear > 0 ? 1 / (0.55 + d.gear * 0.32) : 0;
  const shiftCut = d.shiftKick > 0.6 ? 0.15 : 1; // corte de torque durante a troca
  const accel = t * 62 * gearFactor * shiftCut; // km/h por s
  const drag = 3 + d.speed * 0.045 + (1 - t) * 9; // freio-motor quando solta
  d.speed = Math.max(0, Math.min(MAX_SPEED, d.speed + (accel - drag) * dt));

  // RPM a partir da velocidade na marcha atual
  if (d.gear > 0) {
    const ratio = GEAR_KMH_PER_1000[d.gear];
    let rpm = (d.speed / ratio) * 1000;
    if (rpm > SHIFT_UP_RPM && d.gear < 6) {
      d.gear += 1;
      d.shiftKick = 1;
      rpm = (d.speed / GEAR_KMH_PER_1000[d.gear]) * 1000;
    } else if (rpm < SHIFT_DOWN_RPM && d.gear > 1 && t < 0.5) {
      d.gear -= 1;
      rpm = (d.speed / GEAR_KMH_PER_1000[d.gear]) * 1000;
    }
    // Patinagem da embreagem em 1ª: rpm sobe com o acelerador mesmo parado
    const clutchSlip = d.gear === 1 ? t * 2600 * Math.max(0, 1 - d.speed / 18) : 0;
    const target = Math.max(IDLE_RPM, Math.min(REDLINE_RPM, rpm + clutchSlip));
    d.rpm += (target - d.rpm) * Math.min(1, dt * 12);
    if (d.speed < 0.5 && t < 0.05) d.gear = 0;
  } else {
    d.rpm += (IDLE_RPM + t * 3000 - d.rpm) * Math.min(1, dt * 6);
  }

  d.shiftKick = Math.max(0, d.shiftKick - dt * 3.2);
}

/** Um único loop rAF global, independente do Canvas (o HUD funciona mesmo sem WebGL). */
type Listener = (dt: number) => void;
const listeners = new Set<Listener>();
let raf = 0;
let last = 0;
function loop(now: number) {
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  stepDrive(dt);
  listeners.forEach((l) => l(dt));
  raf = requestAnimationFrame(loop);
}
export function subscribeFrame(l: Listener) {
  listeners.add(l);
  if (!raf) {
    last = 0;
    raf = requestAnimationFrame(loop);
  }
  return () => {
    listeners.delete(l);
    if (listeners.size === 0 && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

export interface DriveSnapshot {
  speed: number;
  rpm: number;
  gear: number;
  throttle: number;
}

/** Snapshot para componentes React, atualizado a ~30 fps. */
export function useDriveSnapshot(): DriveSnapshot {
  const [snap, setSnap] = useState<DriveSnapshot>({ speed: 0, rpm: IDLE_RPM, gear: 0, throttle: 0 });
  useEffect(() => {
    let acc = 0;
    return subscribeFrame((dt) => {
      acc += dt;
      if (acc < 1 / 30) return;
      acc = 0;
      setSnap({ speed: drive.speed, rpm: drive.rpm, gear: drive.gear, throttle: drive.throttleSmoothed });
    });
  }, []);
  return snap;
}
