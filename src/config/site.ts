/**
 * Dados institucionais da JF Oficina.
 * ⚠️ Campos marcados com TODO precisam ser preenchidos com os dados reais
 * antes de publicar (telefone, endereço, horários, redes sociais).
 */
export const site = {
  name: 'JF Oficina e Troca de Óleo',
  shortName: 'JF Oficina',
  slogan: 'Confiança que move você',
  pillars: ['Tecnologia', 'Desempenho', 'Segurança', 'Sempre'] as const,

  contact: {
    /** WhatsApp oficial: DDI + DDD + número, só dígitos */
    whatsapp: '5511958586176',
    phoneDisplay: '+55 11 95858-6176',
    /** endereço oficial (informado pela JF) */
    address: 'Rua Alfredo Becheli, 422 - Jardim Itapark, Mauá\u00a0-\u2060\u00a0SP, 09351\u2011360', // endereço oficial confirmado pela JF (espaços/hífen inseparáveis só evitam quebra de linha)
    /** TODO: link do Google Maps */
    mapsUrl: '',
    /** horário oficial de funcionamento (informado pela JF) */
    hours: [
      { days: 'Domingo', time: 'Fechado' },
      { days: 'Segunda-feira', time: '08:00 às 19:00' },
      { days: 'Terça-feira', time: '08:00 às 19:00' },
      { days: 'Quarta-feira', time: '08:00 às 19:00' },
      { days: 'Quinta-feira', time: '08:00 às 19:00' },
      { days: 'Sexta-feira', time: '08:00 às 19:00' },
      { days: 'Sábado', time: '08:00 às 14:00' },
    ] as { days: string; time: string }[],
    /**
     * Recesso confirmado pela JF (22/12/2026): fechado de 23/12/2026 a 03/01/2027, volta em 04/01/2027.
     * O aviso some sozinho a partir da data de retorno; depois disso pode ser removido.
     */
    closure: { from: '2026-12-23', to: '2027-01-03', reopen: '2027-01-04', text: 'Recesso de fim de ano: fechado de 23/12 a 03/01. Voltamos em 04/01.' },
    /** Instagram oficial */
    instagram: 'https://www.instagram.com/jf_oficina_e_troca_de_oleo/',
    instagramHandle: '@jf_oficina_e_troca_de_oleo',
  },

  /** Localização oficial, usada no mapa da página Contato */
  location: {
    street: 'Rua Alfredo Becheli, 422',
    district: 'Jardim Itapark',
    city: 'Mauá',
    state: 'SP',
    cep: '09351-360',
    country: 'Brasil',
    /**
     * Texto de busca enviado ao Google Maps (mapa e botão COMO CHEGAR). A grafia exibida no
     * site é a oficial da JF ("Becheli"); aqui fica a grafia do cadastro dos Correios para o
     * CEP 09351-360 ("Bechelli"), que é a que posiciona o marcador. Mantida de propósito para
     * não alterar o destino do mapa. Sem coordenadas inventadas.
     */
    mapQuery: 'Rua Alfredo Bechelli, 422 - Jardim Itapark, Mauá - SP, 09351-360, Brasil',
    /**
     * Perfil oficial da JF no Google (Perfil da Empresa / Google Maps), conferido em 22/12/2026:
     * mesmo nome, endereço ("R. Alfredo Becheli, 422"), telefone e horários do site.
     * Coordenadas = marcador do próprio perfil. Os links abaixo abrem o perfil (com as avaliações).
     */
    googlePlaceId: 'ChIJp9LCX8xtzpQR2sBvuAUG3oI',
    googleCid: '9429981291399332058',
    geo: { lat: -23.684889, lng: -46.4354025 },
  },
} as const;

const q = encodeURIComponent(site.location.mapQuery);
/** Mapa incorporado do Google Maps (sem chave de API), com marcador no endereço */
export const mapEmbedUrl = `https://maps.google.com/maps?q=${q}&z=17&hl=pt-BR&output=embed`;
/** Abre o endereço no Google Maps (app no celular, site no computador) */
export const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('JF Oficina e Troca de Óleo, ' + site.location.mapQuery)}&query_place_id=${site.location.googlePlaceId}`;
/** Rota até a oficina a partir da localização do visitante (link oficial do Google Maps) */
export const mapDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${q}&destination_place_id=${site.location.googlePlaceId}`;
/** Perfil oficial no Google Maps e link direto para deixar uma avaliação */
export const googleProfileUrl = `https://www.google.com/maps?cid=${site.location.googleCid}`;
export const googleReviewUrl = `https://search.google.com/local/writereview?placeid=${site.location.googlePlaceId}`;

export function whatsappLink(message = 'Olá! Gostaria de agendar um serviço na JF Oficina.') {
  const n = site.contact.whatsapp;
  if (!n) return '#contato';
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

/** Link oficial wa.me com mensagem pré-preenchida */
export function waMeUrl(message: string) {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Rotas do site. Novas páginas entram aqui e em src/router.tsx */
export const navLinks = [
  { label: 'Início', to: '/' },
  { label: 'Oficina', to: '/#oficina' },
  { label: 'Serviços', to: '/#servicos' },
  { label: 'Diferenciais', to: '/#diferenciais' },
  { label: 'Como funciona', to: '/#como-funciona' },
  { label: 'Contato', to: '/#contato' },
  { label: 'Como chegar', to: '/#localizacao' },
] as const;

/** Abre em nova aba só quando houver número real configurado */
export const waTarget = site.contact.whatsapp ? '_blank' : undefined;
