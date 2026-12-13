import { useRef } from 'react';
import { pillars } from '@/config/content';
import { useReveal } from '@/hooks/useReveal';
import { asset } from '@/lib/asset';

/** Diferenciais: foto vertical do Carlos na bancada da JF + os quatro pilares em "painel de instrumentos" */
export function PillarsSection() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  return (
    <section ref={ref} id="diferenciais" className="band band--pillars">
      <div className="wrap pillars-layout pillars-layout--photo pillars-layout--portrait">
        <header className="section-head section-head--left pillars-head" data-reveal>
          <p className="kicker">Diferenciais</p>
          <h2>Cuidado e confiança em cada detalhe</h2>
          <p className="section-head__lead">Ambiente organizado, processo transparente e atenção técnica em cada veículo que entra no box.</p>
        </header>

        <figure className="pillars-photo" data-reveal="1">
          <div className="pillars-photo__frame">
            <picture>
              <source
                type="image/webp"
                srcSet={`${asset('/media/diferenciais/jf-carlos-640.webp')} 640w, ${asset('/media/diferenciais/jf-carlos-972.webp')} 972w`}
                sizes="(max-width: 1080px) min(100vw, 560px), 34vw"
              />
              <img
                src={asset('/media/diferenciais/jf-carlos-972.jpg')}
                width={972}
                height={1296}
                loading="lazy"
                decoding="async"
                alt="Carlos, da JF Oficina, com a camisa preta e laranja da JF, diante do painel de ferramentas da oficina, da bancada com peças e de um bloco de motor em montagem"
              />
            </picture>
            <span className="pillars-photo__corner pillars-photo__corner--tl" aria-hidden="true" />
            <span className="pillars-photo__corner pillars-photo__corner--br" aria-hidden="true" />
          </div>
          <figcaption className="pillars-photo__tag">
            <span className="pillars-photo__dot" aria-hidden="true" />
            Profissional da JF Oficina
          </figcaption>
        </figure>

        <ol className="pillars">
          {pillars.map((p, i) => (
            <li key={p.title} className="pillar" data-reveal={i}>
              <span className="pillar__gauge" style={{ ['--p' as string]: `${(i + 1) * 25}%` }} aria-hidden="true" />
              <div>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
