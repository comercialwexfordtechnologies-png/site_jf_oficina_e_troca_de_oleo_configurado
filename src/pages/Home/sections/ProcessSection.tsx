import { useEffect, useRef } from 'react';
import { steps } from '@/config/content';
import { useReveal } from '@/hooks/useReveal';
import { loadGsap, whenIdle } from '@/lib/loadGsap';

export function ProcessSection() {
  const ref = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  useReveal(ref);

  // A "pista" laranja se preenche conforme a rolagem (GSAP sob demanda, preparado num momento ocioso)
  useEffect(() => {
    if (!lineRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive = true;
    let stop: (() => void) | undefined;
    let cancelIdle: (() => void) | undefined;
    loadGsap().then(({ gsap }) => {
      cancelIdle = whenIdle(() => {
        if (!alive || !lineRef.current) return;
        const tween = gsap.fromTo(
          lineRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 60%', scrub: true } },
        );
        stop = () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });
    });
    return () => {
      alive = false;
      cancelIdle?.();
      stop?.();
    };
  }, []);

  return (
    <section ref={ref} id="como-funciona" className="band band--process">
      <div className="wrap">
        <header className="section-head" data-reveal>
          <p className="kicker">Como funciona</p>
          <h2>Do agendamento à entrega, sem surpresas</h2>
        </header>
        <div className="track" aria-hidden="true">
          <div ref={lineRef} className="track__fill" />
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title} className="step" data-reveal={i}>
              <span className="step__num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
