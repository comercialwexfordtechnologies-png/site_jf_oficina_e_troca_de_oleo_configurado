import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { usePrefersReducedMotion } from '@/hooks/useEnvironment';

/**
 * SEÇÃO OFICINA — "Nosso espaço. Nossa estrutura."
 * Cinematic Scroll Gallery: três fotografias da JF empilhadas em camadas dentro de um
 * quadro fixo (sticky). A rolagem controla tudo, para frente e para trás:
 *   • cada foto avança devagar (aproximação de câmera) enquanto está em cena;
 *   • a foto seguinte surge como uma janela no centro e se abre até ocupar o quadro,
 *     enquanto a anterior escurece e recua (profundidade);
 *   • ao fim da terceira foto, a página continua normalmente.
 * Nada roda sozinho (sem autoplay). Clique/toque em uma foto abre a ampliação.
 * Com "reduzir movimento": só troca suave de opacidade, sem zoom nem parallax.
 * As imagens são exatamente as enviadas pela JF (apenas convertidas para web).
 */
type Shot = {
  n: string;
  title: string;
  text: string;
  file: string;
  alt: string;
  /** ponto para onde a câmera se aproxima (preserva o que importa no enquadramento) */
  origin: string;
  /** enquadramento no computador (quadro mais largo que a foto) */
  pos: string;
  /** enquadramento no celular */
  mobilePos: string;
  /** dimensões reais da foto (evitam deslocamento de layout) */
  w: number;
  h: number;
};

const SHOTS: Shot[] = [
  {
    n: '01',
    title: 'Nossa fachada',
    text: 'A identidade JF iluminada na entrada, pronta para receber você e o seu carro.',
    file: '01-fachada',
    w: 1447,
    h: 1087,
    alt: 'Fachada da JF Oficina e Troca de Óleo à noite, com o letreiro laranja e o logo da JF, dois carros nos elevadores e um carro branco na calçada',
    origin: '52% 22%',
    pos: '50% 12%',
    mobilePos: '50% 50%',
  },
  {
    n: '02',
    title: 'Nossa estrutura',
    text: 'Elevadores, veículos em manutenção e um ambiente limpo e organizado.',
    file: '02-estrutura',
    w: 1448,
    h: 1086,
    alt: 'Interior da JF Oficina com dois carros prata nos elevadores vermelho e azul, um carro preto no box e prateleiras de óleos e produtos',
    origin: '45% 42%',
    pos: '50% 38%',
    mobilePos: '40% 50%',
  },
  {
    n: '03',
    title: 'Nosso espaço de trabalho',
    text: 'Boxes equipados e cada ferramenta no seu lugar, em todas as etapas do serviço.',
    file: '03-espaco',
    w: 1536,
    h: 1024,
    alt: 'Frente da JF Oficina com o letreiro JF Oficina e Troca de Óleo, os boxes abertos com carros nos elevadores, equipamentos e prateleiras',
    origin: '50% 35%',
    pos: '50% 22%',
    mobilePos: '50% 50%',
  },
];

const src = (f: string, size: 'full' | '900', ext = 'webp') => asset(`/media/oficina/galeria/${f}-${size}.${ext}`);

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** janelas da rolagem: quando cada foto entra (de/até) e o trecho em que fica em cena */
const IN = [
  [0, 0],
  [0.3, 0.46],
  [0.63, 0.79],
];
const LIFE = [
  [0, 0.46],
  [0.3, 0.79],
  [0.63, 1],
];
const INTRO_OUT = [0.1, 0.22];

function progressOf(el: HTMLElement | null) {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const total = r.height - window.innerHeight;
  return total > 0 ? clamp01(-r.top / total) : 0;
}

export function OficinaGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);
  const introRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [introOn, setIntroOn] = useState(true);
  const [zoom, setZoom] = useState<number | null>(null);

  // rolagem → cena (executado a cada quadro de tela, só com a seção na tela)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const amp = coarse ? 0.6 : 1; // movimentos mais leves no toque
    let raf = 0;
    let shown = -1;
    let introShown = true;
    let sp = -1; // progresso suavizado
    let mx = 0;
    let my = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    if (!coarse && !reduced) window.addEventListener('pointermove', onMove, { passive: true });

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const target = progressOf(section);
      sp = sp < 0 || reduced ? target : sp + (target - sp) * 0.16;
      if (Math.abs(target - sp) < 0.0004) sp = target;
      const p = sp;
      px += (mx - px) * 0.06;
      py += (my - py) * 0.06;

      if (introRef.current) {
        const o = 1 - ease((p - INTRO_OUT[0]) / (INTRO_OUT[1] - INTRO_OUT[0]));
        introRef.current.style.opacity = o.toFixed(3);
        introRef.current.style.transform = reduced ? '' : `translate3d(0, ${(-(1 - o) * 24).toFixed(1)}px, 0)`;
        introRef.current.style.visibility = o < 0.01 ? 'hidden' : '';
        // a legenda 01 só entra quando o título da seção já saiu (sem textos sobrepostos)
        const on = o > 0.35;
        if (on !== introShown) {
          introShown = on;
          setIntroOn(on);
        }
      }

      let current = 0;
      SHOTS.forEach((_, i) => {
        const layer = layerRefs.current[i];
        const img = imgRefs.current[i];
        const dim = dimRefs.current[i];
        if (!layer || !img) return;
        const [a, b] = IN[i];
        const reveal = i === 0 ? 1 : ease((p - a) / (b - a));
        // quanto a próxima foto já cobriu esta (para recuar e escurecer)
        const next = i < SHOTS.length - 1 ? ease((p - IN[i + 1][0]) / (IN[i + 1][1] - IN[i + 1][0])) : 0;
        const [l0, l1] = LIFE[i];
        const life = clamp01((p - l0) / (l1 - l0));
        if (reveal > 0.5) current = i;

        layer.style.visibility = reveal <= 0.001 || next >= 0.999 ? 'hidden' : '';
        if (reduced) {
          layer.style.opacity = i === 0 ? '1' : reveal.toFixed(3);
          layer.style.clipPath = '';
          img.style.transform = '';
          if (dim) dim.style.opacity = '0';
          return;
        }
        // janela que se abre do centro até o quadro inteiro
        const ix = (1 - reveal) * 24;
        const iy = (1 - reveal) * 20;
        const rad = (1 - reveal) * 26;
        layer.style.clipPath = i === 0 ? '' : `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% ${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${rad.toFixed(1)}px)`;
        layer.style.opacity = i === 0 ? '1' : Math.min(1, reveal * 3).toFixed(3);
        // câmera: aproxima devagar durante a vida da foto; ao ser coberta, recua um pouco mais
        const s = 1.03 + life * 0.09 * amp + next * 0.05 * amp + (1 - reveal) * 0.1;
        const ty = (0.5 - life) * 2.2 * amp;
        const tx = -px * 1.2;
        img.style.transform = `translate3d(${tx.toFixed(3)}%, ${(ty - py * 0.9).toFixed(3)}%, 0) scale(${s.toFixed(4)})`;
        if (dim) dim.style.opacity = (next * 0.62).toFixed(3);
      });

      // só a foto em cena recebe o clique de ampliar
      layerRefs.current.forEach((layer, i) => {
        if (layer) layer.style.pointerEvents = i === current ? 'auto' : 'none';
      });

      barRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const [l0, l1] = i === 0 ? [0, IN[1][1]] : i === 1 ? [IN[1][1], IN[2][1]] : [IN[2][1], 1];
        bar.style.transform = `scaleX(${clamp01((p - l0) / (l1 - l0)).toFixed(3)})`;
      });

      if (current !== shown) {
        shown = current;
        setActive(current);
      }
    };
    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: '15% 0px' });
    io.observe(section);
    return () => {
      io.disconnect();
      stop();
      window.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);

  /** leva a rolagem até o meio da cena escolhida */
  const goTo = useCallback((i: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const total = section.offsetHeight - window.innerHeight;
    const at = [0.12, 0.55, 0.92][i];
    window.scrollTo({ top: section.offsetTop + total * at, behavior: reduced ? 'auto' : 'smooth' });
  }, [reduced]);

  return (
    <section ref={sectionRef} id="oficina" className="ofc" aria-labelledby="ofc-titulo">
      <div className="ofc__sticky">
        <div className="ofc__frame">
          {SHOTS.map((s, i) => (
            <div
              key={s.file}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className="ofc__layer"
              style={{ zIndex: i + 1 }}
            >
              <button
                type="button"
                className="ofc__shot"
                onClick={() => setZoom(i)}
                tabIndex={i === active ? 0 : -1}
                aria-hidden={i !== active}
                aria-label={`Ampliar foto ${s.n}: ${s.title}`}
              >
                <picture>
                  <source type="image/webp" srcSet={`${src(s.file, '900')} 900w, ${src(s.file, 'full')} 1536w`} sizes="100vw" />
                  <img
                    ref={(el) => {
                      imgRefs.current[i] = el;
                    }}
                    src={src(s.file, 'full', 'jpg')}
                    alt={s.alt}
                    width={s.w}
                    height={s.h}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    style={{ transformOrigin: s.origin, ['--pos' as string]: s.pos, ['--mpos' as string]: s.mobilePos }}
                  />
                </picture>
              </button>
              <div
                ref={(el) => {
                  dimRefs.current[i] = el;
                }}
                className="ofc__dim"
                aria-hidden="true"
              />
            </div>
          ))}
          <div className="ofc__shade" aria-hidden="true" />


          <span className="ofc__zoomhint" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" />
            </svg>
            Ampliar
          </span>
        </div>

        <div ref={introRef} className="ofc__intro">
          <p className="kicker">A Oficina</p>
          <h2 id="ofc-titulo">
            Nosso espaço.
            <br />
            Nossa estrutura.
          </h2>
          <p>Uma estrutura preparada para cuidar do seu veículo com tecnologia, organização e atenção em cada detalhe.</p>
        </div>

        <div className="ofc__captions">
          {SHOTS.map((s, i) => (
            <article key={s.n} className={`ofc__cap ${i === active && !(i === 0 && introOn) ? 'is-on' : ''}`} aria-hidden={i !== active}>
              <p className="ofc__num">
                <b>{s.n}</b>
                <span>/ 03</span>
              </p>
              <h3>{s.title}</h3>
              <p className="ofc__text">{s.text}</p>
            </article>
          ))}
        </div>

        <nav className="ofc__steps" aria-label="Fotos da oficina">
          {SHOTS.map((s, i) => (
            <button key={s.n} type="button" className={i === active ? 'is-on' : ''} onClick={() => goTo(i)} aria-label={`Ir para ${s.n}: ${s.title}`} aria-current={i === active ? 'step' : undefined}>
              <span>{s.n}</span>
              <i>
                <em
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                />
              </i>
            </button>
          ))}
        </nav>
      </div>

      {zoom !== null && <Lightbox index={zoom} onIndex={setZoom} onClose={() => setZoom(null)} />}
    </section>
  );
}

/** Ampliação da foto: Esc fecha, setas navegam, deslizar no celular troca de foto */
function Lightbox({ index, onIndex, onClose }: { index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const s = SHOTS[index];
  const go = useCallback((d: number) => onIndex((index + d + SHOTS.length) % SHOTS.length), [index, onIndex]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const html = document.documentElement;
    const old = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => {
      html.style.overflow = old;
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  return (
    <div
      ref={dialogRef}
      className="ofc-lb"
      role="dialog"
      aria-modal="true"
      aria-label={`Foto ${s.n} de 03: ${s.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <figure className="ofc-lb__fig">
        <picture key={s.file}>
          <source type="image/webp" srcSet={src(s.file, 'full')} />
          <img src={src(s.file, 'full', 'jpg')} alt={s.alt} />
        </picture>
        <figcaption>
          <b>{s.n}</b> {s.title}
        </figcaption>
      </figure>
      <button ref={closeRef} type="button" className="ofc-lb__close" onClick={onClose} aria-label="Fechar ampliação">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <button type="button" className="ofc-lb__nav ofc-lb__nav--prev" onClick={() => go(-1)} aria-label="Foto anterior">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button type="button" className="ofc-lb__nav ofc-lb__nav--next" onClick={() => go(1)} aria-label="Próxima foto">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
