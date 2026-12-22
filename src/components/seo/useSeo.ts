import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { headHtml, pageMeta } from '@/config/seo';
import { trackPageView } from '@/lib/analytics';

/**
 * Mantém o <head> (título, descrição, canonical, Open Graph e JSON-LD) de acordo com a página
 * atual quando o visitante navega sem recarregar. No primeiro carregamento o HTML pré-renderizado
 * já traz o <head> correto; aqui ele só é trocado se a página mudou.
 */
export function useSeo(notFound = false) {
  const { pathname } = useLocation();
  useEffect(() => {
    const m = pageMeta(notFound ? '/__404' : pathname);
    const meta = notFound ? { ...m, path: pathname } : m;
    const html = headHtml(meta, { notFound });
    const current = document.head.querySelector('title[data-seo]')?.textContent;
    if (current !== meta.title || document.head.dataset.seoPath !== pathname) {
      document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
      document.head.querySelectorAll('title').forEach((el) => el.remove());
      document.head.insertAdjacentHTML('afterbegin', html);
      document.head.dataset.seoPath = pathname;
    }
    trackPageView(pathname, meta.title);
  }, [pathname, notFound]);
}
