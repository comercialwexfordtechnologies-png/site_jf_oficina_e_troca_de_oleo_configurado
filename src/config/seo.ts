/**
 * SEO: metadados por página e dados estruturados (JSON-LD).
 * Usado em dois lugares: na pré-renderização (scripts/prerender.mjs grava o <head> de cada
 * página no HTML) e no navegador (useSeo atualiza o <head> ao navegar entre páginas).
 */
import { serviceSlides } from './content';
import { servicePageBySlug, servicePages, type ServicePageData } from './services';
import { site } from './site';

/** Domínio oficial (HTTPS + www) */
export const SITE_URL = 'https://www.jfoficina.com.br';
/** data da última revisão do conteúdo (lastmod do sitemap): atualize ao mudar textos das páginas */
export const CONTENT_UPDATED = '2026-12-22';
export const abs = (p: string) => `${SITE_URL}${p === '/' ? '/' : p}`;

const BUSINESS_ID = `${SITE_URL}/#oficina`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const OG_IMAGE = { url: abs('/brand/og-image.jpg'), width: 1200, height: 675 };

export type PageMeta = {
  path: string;
  title: string;
  description: string;
  robots: string;
  ogImage: { url: string; width: number; height: number; alt: string };
  jsonLd: object[];
  /** entra no sitemap.xml */
  inSitemap: boolean;
};

const DAY_MAP: Record<string, string> = {
  Domingo: 'Sunday',
  'Segunda-feira': 'Monday',
  'Terça-feira': 'Tuesday',
  'Quarta-feira': 'Wednesday',
  'Quinta-feira': 'Thursday',
  'Sexta-feira': 'Friday',
  Sábado: 'Saturday',
};

function openingHours() {
  const groups = new Map<string, string[]>();
  for (const h of site.contact.hours) {
    const m = h.time.match(/(\d{2}:\d{2}) às (\d{2}:\d{2})/);
    if (!m) continue;
    const key = `${m[1]}-${m[2]}`;
    groups.set(key, [...(groups.get(key) ?? []), DAY_MAP[h.days]]);
  }
  return [...groups].map(([k, days]) => {
    const [opens, closes] = k.split('-');
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
  });
}

/** Empresa (AutoRepair = subtipo de LocalBusiness). Mesmo @id em todas as páginas. */
export function businessJsonLd() {
  const l = site.location;
  return {
    '@type': 'AutoRepair',
    '@id': BUSINESS_ID,
    name: site.name,
    alternateName: site.shortName,
    slogan: site.slogan,
    url: abs('/'),
    logo: abs('/brand/jf-logo-520.webp'),
    image: [OG_IMAGE.url, abs('/brand/jf-hero-live.jpg')],
    telephone: `+${site.contact.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: l.street,
      addressLocality: l.city,
      addressRegion: l.state,
      postalCode: l.cep,
      addressCountry: 'BR',
    },
    // área de atendimento: a cidade onde a oficina está. Ampliar só com confirmação da JF.
    areaServed: { '@type': 'City', name: 'Mauá', containedInPlace: { '@type': 'State', name: 'São Paulo' } },
    geo: { '@type': 'GeoCoordinates', latitude: l.geo.lat, longitude: l.geo.lng },
    hasMap: `https://www.google.com/maps?cid=${l.googleCid}`,
    openingHoursSpecification: openingHours(),
    // fechamento temporário (recesso) enquanto vigente na data do build
    ...(site.contact.closure && new Date().toISOString().slice(0, 10) < site.contact.closure.reopen
      ? {
          specialOpeningHoursSpecification: [
            { '@type': 'OpeningHoursSpecification', opens: '00:00', closes: '00:00', validFrom: site.contact.closure.from, validThrough: site.contact.closure.to },
          ],
        }
      : {}),
    sameAs: [site.contact.instagram, `https://www.google.com/maps?cid=${l.googleCid}`],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Serviços da JF Oficina',
      itemListElement: servicePages.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', '@id': `${abs('/' + s.slug)}#servico`, name: s.name },
      })),
    },
  };
}

function websiteJsonLd() {
  return { '@type': 'WebSite', '@id': WEBSITE_ID, url: abs('/'), name: site.name, inLanguage: 'pt-BR', publisher: { '@id': BUSINESS_ID } };
}

function webPage(path: string, title: string, description: string, extra: object = {}) {
  return {
    '@type': 'WebPage',
    '@id': `${abs(path)}#webpage`,
    url: abs(path),
    name: title,
    description,
    inLanguage: 'pt-BR',
    isPartOf: { '@id': WEBSITE_ID },
    ...extra,
  };
}

function breadcrumb(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${abs(items[items.length - 1].path)}#breadcrumb`,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

const graph = (nodes: object[]) => [{ '@context': 'https://schema.org', '@graph': nodes }];

const HOME_TITLE = 'Oficina Mecânica e Troca de Óleo em Mauá | JF Oficina';
const HOME_DESC =
  'Oficina mecânica no Jardim Itapark, em Mauá. Troca de óleo e filtros, revisão preventiva e diagnóstico automotivo. Solicite seu orçamento pelo WhatsApp.';

function servicePageMeta(s: ServicePageData): PageMeta {
  const path = `/${s.slug}`;
  const slide = serviceSlides[s.slide];
  return {
    path,
    title: s.metaTitle,
    description: s.metaDescription,
    robots: 'index, follow, max-image-preview:large',
    ogImage: { ...OG_IMAGE, alt: `${s.name} na JF Oficina, em Mauá` },
    inSitemap: true,
    jsonLd: graph([
      businessJsonLd(),
      websiteJsonLd(),
      webPage(path, s.metaTitle, s.metaDescription, {
        about: { '@id': `${abs(path)}#servico` },
        breadcrumb: { '@id': `${abs(path)}#breadcrumb` },
        primaryImageOfPage: abs(slide.photo),
      }),
      {
        '@type': 'Service',
        '@id': `${abs(path)}#servico`,
        name: s.name,
        serviceType: s.name,
        description: s.metaDescription,
        url: abs(path),
        image: abs(slide.photo),
        provider: { '@id': BUSINESS_ID },
        areaServed: { '@type': 'City', name: 'Mauá' },
      },
      breadcrumb([
        { name: 'Início', path: '/' },
        { name: s.name, path },
      ]),
      // perguntas frequentes visíveis na própria página (mesmo texto)
      {
        '@type': 'FAQPage',
        '@id': `${abs(path)}#faq`,
        isPartOf: { '@id': `${abs(path)}#webpage` },
        mainEntity: s.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
    ]),
  };
}

export const PRIVACY_PATH = '/politica-de-privacidade';

export function pageMeta(path: string): PageMeta {
  const clean = path.replace(/\/+$/, '') || '/';
  if (clean === '/') {
    return {
      path: '/',
      title: HOME_TITLE,
      description: HOME_DESC,
      robots: 'index, follow, max-image-preview:large',
      ogImage: { ...OG_IMAGE, alt: 'JF Oficina e Troca de Óleo, oficina mecânica em Mauá' },
      inSitemap: true,
      jsonLd: graph([businessJsonLd(), websiteJsonLd(), webPage('/', HOME_TITLE, HOME_DESC, { about: { '@id': BUSINESS_ID } })]),
    };
  }
  const svc = servicePageBySlug(clean.slice(1));
  if (svc) return servicePageMeta(svc);
  if (clean === PRIVACY_PATH) {
    const t = 'Política de Privacidade | JF Oficina e Troca de Óleo';
    const d = 'Como o site da JF Oficina e Troca de Óleo trata dados pessoais, cookies e conteúdo de terceiros, conforme a LGPD.';
    return {
      path: PRIVACY_PATH,
      title: t,
      description: d,
      robots: 'index, follow',
      ogImage: { ...OG_IMAGE, alt: 'JF Oficina e Troca de Óleo' },
      inSitemap: true,
      jsonLd: graph([websiteJsonLd(), webPage(PRIVACY_PATH, t, d)]),
    };
  }
  return {
    path: clean,
    title: 'Página não encontrada | JF Oficina',
    description: 'A página procurada não existe. Veja os serviços da JF Oficina e Troca de Óleo, em Mauá.',
    robots: 'noindex, follow',
    ogImage: { ...OG_IMAGE, alt: 'JF Oficina e Troca de Óleo' },
    inSitemap: false,
    jsonLd: [],
  };
}

/** Todas as páginas públicas (pré-renderização e sitemap) */
export const publicPaths = ['/', ...servicePages.map((s) => `/${s.slug}`), PRIVACY_PATH];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** <head> da página em HTML (usado na pré-renderização). O 404 não tem canonical. */
export function headHtml(m: PageMeta, opts: { notFound?: boolean } = {}) {
  const canonical = opts.notFound ? '' : `<link rel="canonical" href="${abs(m.path)}" />`;
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${m.robots}" />`,
    canonical,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    opts.notFound ? '' : `<meta property="og:url" content="${abs(m.path)}" />`,
    `<meta property="og:image" content="${m.ogImage.url}" />`,
    `<meta property="og:image:width" content="${m.ogImage.width}" />`,
    `<meta property="og:image:height" content="${m.ogImage.height}" />`,
    `<meta property="og:image:alt" content="${esc(m.ogImage.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${m.ogImage.url}" />`,
    ...m.jsonLd.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ];
  // data-seo marca as tags que o navegador troca ao mudar de página (useSeo)
  return tags
    .filter(Boolean)
    .map((t) => t.replace(/^<(title|meta|link|script)/, '<$1 data-seo'))
    .join('\n    ');
}
