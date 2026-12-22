/**
 * Google Analytics 4 — propriedade "JF Oficina e Troca de Óleo" (ID de métricas G-GH6TBQ0KMG).
 *
 * O ID vem da variável VITE_GA4_ID (Vercel › Settings › Environment Variables) e entra no
 * build. Sem essa variável nada é carregado e o aviso de cookies mostra só o mapa.
 * Eventos e integração com o CRM: docs/INTEGRACAO-GA4-CRM.md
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
let configuredPath = '';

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
    // O GA4 registra sozinho o page_view da página aberta no momento do consentimento
    // (medição otimizada, não desativável). Daqui em diante só as navegações internas.
    configuredPath = lastPath || location.pathname;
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
  if (path === configuredPath) {
    configuredPath = ''; // já contado pelo GA4 ao carregar
    return;
  }
  configuredPath = '';
  if (allowed && loaded) sendPageView(path, title);
}

/** Página atual em categorias fixas, para cruzar eventos por página e serviço. */
const SERVICE_SLUGS = ['troca-de-oleo', 'revisao-preventiva', 'filtros-e-lubrificacao', 'diagnostico-automotivo', 'manutencao-automotiva'];
function pageContext(): Record<string, string> {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const slug = path.slice(1);
  if (path === '/') return { page_type: 'home' };
  if (SERVICE_SLUGS.includes(slug)) return { page_type: 'servico', page_service: slug };
  if (slug === 'politica-de-privacidade') return { page_type: 'privacidade' };
  return { page_type: 'outra' };
}

// evita contar duas vezes o mesmo evento por clique duplo / toque repetido
const recent = new Map<string, number>();
function isDuplicate(key: string) {
  const now = Date.now();
  const last = recent.get(key) ?? 0;
  recent.set(key, now);
  return now - last < 1500;
}

/** Evento sem dados pessoais. params: só textos fixos do site (serviço, seção, formulário). */
export function trackEvent(name: string, params: Record<string, string> = {}) {
  if (!analyticsEnabled || !allowed || !loaded) return;
  if (isDuplicate(name + '|' + JSON.stringify(params))) return;
  window.gtag?.('event', name, { ...pageContext(), ...params, page_path: location.pathname });
}

/**
 * Solicitação de contato: formulário validado que abriu o WhatsApp com a mensagem pronta.
 * Envia só o identificador do formulário e o serviço escolhido na lista fixa do site —
 * nunca nome, telefone, modelo, ano ou mensagem.
 */
export function trackLead(formId: 'formulario_contato' | 'widget_whatsapp', service?: string) {
  trackEvent('generate_lead', { form_id: formId, method: 'whatsapp', ...(service ? { service: service.slice(0, 60) } : {}) });
}

/**
 * Cliques identificados pelo link (delegação, sem mexer no visual):
 *  • whatsapp_click  — qualquer link do WhatsApp (botões, cards, rodapé)
 *  • quote_request   — botão "Pedir orçamento" (data-quote), além do whatsapp_click
 *  • phone_click / directions_click / map_open_click
 * Links de envio dos formulários (data-ga-form) são contados só por trackLead, depois da validação.
 */
function installClickTracking() {
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.dataset.gaForm !== undefined) return;
      const href = a.href;
      const where =
        a.dataset.gaLocation ||
        (a.closest('header.header') ? 'cabecalho' : a.closest('footer.footer') ? 'rodape' : a.closest('.svp-hero') ? 'topo_servico' : a.closest('.wa') ? 'widget_whatsapp' : '') ||
        a.closest('[id]:not(#root)')?.id ||
        'pagina';
      const service = a.dataset.service;
      const extra: Record<string, string> = { link_location: where, ...(service ? { service } : {}) };
      if (href.startsWith('https://wa.me/') || href.startsWith('https://api.whatsapp.com/')) {
        trackEvent('whatsapp_click', extra);
        if (a.dataset.quote !== undefined) trackEvent('quote_request', { ...extra, method: 'whatsapp' });
      } else if (href.startsWith('tel:')) {
        trackEvent('phone_click', extra);
      } else if (href.includes('google.com/maps/dir/')) {
        trackEvent('directions_click', extra);
      } else if (href.includes('google.com/maps/search/') || href.includes('maps.google.com')) {
        trackEvent('map_open_click', extra);
      }
    },
    { capture: true },
  );
}
