import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { site, waTarget, whatsappLink } from '@/config/site';
import { asset } from '@/lib/asset';
import { addScrollImpulse, drive, MAX_SPEED, subscribeFrame } from '@/state/driveStore';
import { usePrefersReducedMotion } from '@/hooks/useEnvironment';
import { HeroGauge } from './HeroGauge';
import { SoundButton, ThrottleButton, useThrottleKeys, VolumeControl } from './HeroControls';
import { IMG_H, IMG_W, pct, SPOTS } from './heroGeometry';

/**
 * HERO — a imagem original da JF Oficina (HR-V, HB20 e a oficina) é a protagonista.
 * Sobre ela ficam apenas: ponteiro/visor reais no velocímetro da arte, os
 * controles de som/volume nos lugares em que a arte já os desenha, o botão de
 * acelerar no piso livre e o texto no canto do mezanino — nada sobre os carros.
 *
 * Aceleração: segurar o botão / Espaço, ou rolar a página (impulso por rolagem).
 * Para trocar o enquadramento, ajuste heroGeometry.ts e .hero no CSS.
 */
const ease = [0.16, 1, 0.3, 1] as const;

const sound = SPOTS.sound;
const soundStyle = pct(sound.cx - sound.r, sound.cy - sound.r, sound.r * 2, sound.r * 2);
const volumeStyle = pct(SPOTS.volume.x, SPOTS.volume.y, SPOTS.volume.w, SPOTS.volume.h);
const throttleStyle = pct(SPOTS.throttle.x, SPOTS.throttle.y, SPOTS.throttle.w, SPOTS.throttle.h);
const lightPos = (p: { x: number; y: number }) => ({ left: `${(p.x / IMG_W) * 100}%`, top: `${(p.y / IMG_H) * 100}%` });

export function HeroSection() {
  const frameRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useThrottleKeys();

  // rolagem da página = impulso de aceleração
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      addScrollImpulse(y - lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // efeitos de velocidade sobre a imagem: leve aproximação, tremor, riscos de luz e faróis
  useEffect(() => {
    return subscribeFrame(() => {
      const sp = drive.speed / MAX_SPEED;
      const t = performance.now() / 1000;
      const fx = fxRef.current;
      if (fx) {
        fx.style.setProperty('--sp', sp.toFixed(3));
        fx.style.setProperty('--thr', drive.throttleSmoothed.toFixed(3));
      }
      const f = frameRef.current;
      if (!f || reduced) return;
      const shake = sp * sp * 2.2 + drive.shiftKick * 1.4;
      const sx = Math.sin(t * 41) * shake;
      const sy = Math.sin(t * 57 + 1.3) * shake;
      f.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) scale(${(1 + sp * 0.025).toFixed(4)})`;
    });
  }, [reduced]);

  return (
    <section id="inicio" className="hero" aria-label="JF Oficina e Troca de Óleo">
      <div className="hero__stage">
        <div className="hero__frame" ref={frameRef}>
          <picture>
            <source
              srcSet={`${asset('/brand/jf-hero-live-960.webp')} 960w, ${asset('/brand/jf-hero-live-1280.webp')} 1280w, ${asset('/brand/jf-hero-live.webp')} 1672w`}
              sizes="100vw"
              type="image/webp"
            />
            <img
              className="hero__img"
              src={asset('/brand/jf-hero-live.jpg')}
              width={IMG_W}
              height={IMG_H}
              alt="Oficina JF com um Honda HR-V prata no elevador e um Hyundai HB20 cinza em destaque no piso iluminado em laranja e azul"
              fetchPriority="high"
              decoding="async"
            />
          </picture>

          <div className="hero__fx" ref={fxRef} aria-hidden="true">
            <span className="hero__streaks" />
            {[...SPOTS.hb20Lights, ...SPOTS.hrvLights].map((p, i) => (
              <span key={i} className={`hero__lamp ${i < 2 ? 'hero__lamp--hb20' : ''}`} style={lightPos(p)} />
            ))}
          </div>

          <HeroGauge />

          {/* controles sobre a arte (telas largas) */}
          <SoundButton className="hero__on-art" style={soundStyle} />
          <VolumeControl className="hero__on-art" style={volumeStyle} />
          <ThrottleButton className="hero__on-art" style={throttleStyle} />
        </div>

        <div className="hero__copy">
          <motion.p className="hero__kicker" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }}>
            <span>
              Oficina mecânica e troca de óleo<span className="hero__kicker-city"> em Mauá</span>
            </span>
          </motion.p>
          <motion.h1 className="hero__title" initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.45, ease }}>
            Seu carro no ritmo <span>certo.</span>
          </motion.h1>
          <motion.p className="hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.6, ease }}>
            {site.slogan}.
          </motion.p>
          <motion.div className="hero__actions" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.75, ease }}>
            <a className="btn btn--primary" href={whatsappLink()} target={waTarget} rel="noreferrer">
              Agendar pelo WhatsApp
            </a>
            <a className="btn btn--ghost" href="#servicos">
              Ver serviços
            </a>
          </motion.div>
        </div>

        {/* controles em barra (celular / telas em pé) */}
        <div className="hero__dock">
          <SoundButton />
          <VolumeControl />
          <ThrottleButton />
        </div>
      </div>
    </section>
  );
}
