import { useEffect, useState, type CSSProperties } from 'react';
import { useEngineAudio } from '@/audio/useEngineAudio';
import { input } from '@/state/driveStore';

/** Botão de som: liga/desliga o ronco do motor */
export function SoundButton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const { enabled, toggle } = useEngineAudio();
  return (
    <button
      type="button"
      className={`hc-sound ${enabled ? 'is-on' : ''} ${className}`}
      style={style}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Desligar o som do motor' : 'Ligar o som do motor'}
      title={enabled ? 'Desligar som' : 'Ligar som do motor'}
    >
      <span className="hc-sound__disc">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
          {enabled ? (
            <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </span>
    </button>
  );
}

/** Volume do motor: barra segmentada no estilo da arte */
export function VolumeControl({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const { volume, setVolume } = useEngineAudio();
  return (
    <label className={`hc-volume ${className}`} style={style}>
      <span className="sr-only">Volume do motor</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        style={{ ['--v' as string]: `${volume * 100}%` }}
      />
    </label>
  );
}

/** Botão de acelerar (segurar). Teclado: Espaço ou seta ↑ — ver useThrottleKeys */
export function ThrottleButton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const [holding, setHolding] = useState(false);
  const press = () => {
    input.hold = 1;
    setHolding(true);
  };
  const release = () => {
    input.hold = 0;
    setHolding(false);
  };
  return (
    <button
      type="button"
      className={`hc-throttle ${holding ? 'is-holding' : ''} ${className}`}
      style={style}
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          press();
        }
      }}
      onKeyUp={release}
      onBlur={release}
    >
      <span className="hc-throttle__main">{holding ? 'Acelerando…' : 'Segure para acelerar'}</span>
      <span className="hc-throttle__hint">ou role a página</span>
    </button>
  );
}

/** Espaço ou ↑ acelera enquanto o topo da página está visível */
export function useThrottleKeys() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
      if (window.scrollY > window.innerHeight * 0.6) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
      e.preventDefault();
      input.hold = 1;
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') input.hold = 0;
    };
    const blur = () => (input.hold = 0);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      input.hold = 0;
    };
  }, []);
}
