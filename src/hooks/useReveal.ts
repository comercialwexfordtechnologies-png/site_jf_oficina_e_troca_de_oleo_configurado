import { useEffect, type RefObject } from 'react';
import { loadGsap, whenIdle } from '@/lib/loadGsap';

/**
 * Anima elementos com [data-reveal] dentro do container quando entram na tela.
 * Respeita prefers-reduced-motion. O GSAP é carregado sob demanda e cada seção prepara
 * suas animações num momento ocioso, para não travar o carregamento.
 */
export function useReveal(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let alive = true;
    let revert: (() => void) | undefined;
    let cancelIdle: (() => void) | undefined;
    loadGsap().then(({ gsap }) => {
      if (!alive) return;
      cancelIdle = whenIdle(() => {
        if (!alive) return;
        const ctx = gsap.context(() => {
          const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root);
          items.forEach((el, i) => {
            gsap.from(el, {
              y: 40,
              opacity: 0,
              duration: 0.9,
              ease: 'power3.out',
              delay: (Number(el.dataset.reveal) || 0) * 0.08 + (i % 4) * 0.02,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
          });
        }, root);
        revert = () => ctx.revert();
      });
    });
    return () => {
      alive = false;
      cancelIdle?.();
      revert?.();
    };
  }, [ref]);
}
