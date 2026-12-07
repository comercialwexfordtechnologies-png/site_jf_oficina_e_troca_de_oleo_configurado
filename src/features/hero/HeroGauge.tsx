import { useEffect, useRef } from 'react';
import { drive, subscribeFrame } from '@/state/driveStore';
import { engineSound } from '@/audio/EngineSound';
import { dialAt, IMG_H, IMG_W, PIVOT, SPOTS } from './heroGeometry';

/**
 * Camada SVG sobre o velocímetro da própria imagem: ponteiro, número "100"
 * do mostrador, visor digital e marcha. viewBox = pixels da imagem original.
 */
export function HeroGauge() {
  const needle = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const value = useRef<SVGTextElement>(null);
  const gear = useRef<SVGTextElement>(null);

  useEffect(() => {
    let last = -1;
    return subscribeFrame(() => {
      engineSound.update(drive.rpm, drive.throttleSmoothed, drive.shiftKick);
      const v = drive.speed;
      const jitter = v > 120 ? (Math.random() - 0.5) * (v / 240) * 1.1 : 0;
      const { a, r } = dialAt(v);
      const rad = ((a + jitter) * Math.PI) / 180;
      const ux = Math.sin(rad);
      const uy = -Math.cos(rad);
      const nx = -uy;
      const ny = ux;
      const L = r * 1.32;
      const b = 20; // começa por baixo da tampa
      const w0 = 6.5;
      const w1 = 1.6;
      const p = (d: number, w: number, s: 1 | -1) => `${PIVOT.x + ux * d + nx * w * s} ${PIVOT.y + uy * d + ny * w * s}`;
      const d = `M ${p(b, w0, 1)} L ${p(L, w1, 1)} L ${p(L + 4, 0, 1)} L ${p(L, w1, -1)} L ${p(b, w0, -1)} Z`;
      needle.current?.setAttribute('d', d);
      glow.current?.setAttribute('d', d);
      const n = Math.round(v);
      if (n !== last && value.current) {
        value.current.textContent = String(n);
        last = n;
      }
      if (gear.current) gear.current.textContent = drive.gear === 0 ? 'N' : `${drive.gear}ª`;
    });
  }, []);

  return (
    <svg className="hero__gauge" viewBox={`0 0 ${IMG_W} ${IMG_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hgNeedle" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff5a00" />
          <stop offset="0.6" stopColor="#ff9a2e" />
          <stop offset="1" stopColor="#ffe2a6" />
        </linearGradient>
        <filter id="hgBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="hgSoft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* número 100 do mostrador (o original da arte estava ilegível) */}
      <text x={361} y={491} className="hg-label" textAnchor="middle">
        100
      </text>

      <path ref={glow} fill="#ff7a00" opacity={0.75} filter="url(#hgBlur)" />
      <path ref={needle} fill="url(#hgNeedle)" filter="url(#hgSoft)" />

      {/* visor digital */}
      <text ref={value} x={SPOTS.readout.x} y={SPOTS.readout.y + 18} className="hg-value" textAnchor="middle">
        0
      </text>
      <text x={516} y={694} className="hg-gear-label" textAnchor="end">
        marcha
      </text>
      <text ref={gear} x={516} y={720} className="hg-gear" textAnchor="end">
        N
      </text>
    </svg>
  );
}
