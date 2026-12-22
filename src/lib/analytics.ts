/**
 * Google Analytics 4 — preparado, DESLIGADO até existir um ID real.
 *
 * Para ativar: na Vercel, em Settings › Environment Variables, crie VITE_GA4_ID com o ID da
 * propriedade (formato G-XXXXXXXXXX) e faça um novo deploy. Sem essa variável nada é carregado
 * e o aviso de cookies continua mostrando só o mapa.
 *
 * Regras:
 *  • o script do Google só é carregado depois que o visitante aceita "Análise de visitas";
 *  • nenhum dado digitado nos formulários (nome, telefone, mensagem) é enviado ao Analytics,
 *    apenas o nome do evento e informações da página (serviço, seção);
 *  • IP anonimizado é o padrão do GA4; sinais de publicidade ficam desativados.
 */
export const GA_ID: string = (import.meta.env.VITE_GA4_ID as string | undefined)?.trim() || '';
export const analyticsEnabled = /^G-[A-Z0-9]{4,}$/.test(GA_ID);

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let loaded = false;
let allowed = false;
let lastPath = '';

export function setAnalyticsConsent(granted: boolean) {
  if (!analyticsEnabled || typeof window === 'undefined') return;
  allowed = granted;
  if (!granted) {
    if (loaded) window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    return;
  }
  if (!loaded) {
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    installClickTracking();
    if (lastPath) sendPageView(lastPath, document.title);
  } else {
    window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
  }
}

function sendPageView(path: string, title: string) {
  window.gtag?.('event', 'page_view', { page_path: path, page_location: location.origin + path, page_title: title });
}

export function trackPageView(path: string, title: string) {
  if (!analyticsEnabled || path === lastPath) return;
  lastPath = path;
  if (allowed && loaded) sendPageView(path, title);
}

/** Evento sem dados pessoais. params: só textos fixos do site (serviço, seção). */
export function trackEvent(name: string, params: Record<string, string> = {}) {
  if (!analyticsEnabled || !allowed || !loaded) return;
  window.gtag?.('event', name, { ...params, page_path: location.pathname });
}

/** Cliques em WhatsApp, telefone e Como chegar, identificados pelo link (delegação, sem mexer nos componentes) */
function installClickTracking() {
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.href;
      const where = a.closest('[id]')?.id || 'pagina';
      if (href.startsWith('https://wa.me/')) {
        const service = a.dataset.service;
        trackEvent('whatsapp_click', { link_location: where, ...(service ? { service } : {}) });
        if (service || /orçamento|orcamento/i.test(a.textContent || '')) trackEvent('generate_lead', { method: 'whatsapp', link_location: where });
      } else if (href.startsWith('tel:')) {
        trackEvent('phone_click', { link_location: where });
      } else if (href.includes('google.com/maps/dir/')) {
        trackEvent('directions_click', { link_location: where });
      } else if (href.includes('google.com/maps/search/')) {
        trackEvent('map_open_click', { link_location: where });
      }
    },
    { capture: true },
  );
}
