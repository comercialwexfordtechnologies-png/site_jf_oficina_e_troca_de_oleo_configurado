/**
 * Conteúdo editável da HOME.
 * ⚠️ Confirme com a JF Oficina a lista de serviços oferecidos antes de publicar.
 */
export type IconName =
  | 'oil'
  | 'check'
  | 'brake'
  | 'suspension'
  | 'injection'
  | 'scanner'
  | 'cooling'
  | 'battery'
  | 'oilcan'
  | 'clipboard'
  | 'filter'
  | 'engine'
  | 'tools';

export const services: { icon: IconName; title: string; text: string }[] = [
  { icon: 'oil', title: 'Troca de óleo e filtros', text: 'Óleo na especificação do fabricante, filtros de óleo, ar, combustível e cabine.' },
  { icon: 'check', title: 'Revisão preventiva', text: 'Checklist completo para rodar tranquilo e evitar surpresas na estrada.' },
  { icon: 'brake', title: 'Freios', text: 'Pastilhas, discos, fluido e regulagem para frear com segurança.' },
  { icon: 'suspension', title: 'Suspensão e direção', text: 'Amortecedores, buchas, pivôs e terminais: estabilidade e conforto.' },
  { icon: 'injection', title: 'Injeção eletrônica', text: 'Limpeza de bicos, velas, bobinas e ajuste para o motor responder bem.' },
  { icon: 'scanner', title: 'Diagnóstico por scanner', text: 'Leitura de falhas da central eletrônica antes de trocar qualquer peça.' },
  { icon: 'cooling', title: 'Arrefecimento', text: 'Radiador, bomba d’água, mangueiras e aditivo na medida certa.' },
  { icon: 'battery', title: 'Elétrica e bateria', text: 'Teste de bateria, alternador e motor de partida.' },
];

/** Carrossel de serviços (seção SERVIÇOS). Fotos em public/media/servicos/ */
export const serviceSlides: { icon: IconName; title: string; text: string; details: string[]; photo: string; alt: string }[] = [
  {
    icon: 'oilcan',
    title: 'Troca de Óleo',
    text: 'Lubrificantes, filtros e cuidado com o motor.',
    details: ['Óleo na especificação do fabricante', 'Troca do filtro de óleo', 'Conferência de níveis'],
    photo: '/media/servicos/servico-troca-de-oleo.webp',
    alt: 'Óleo dourado sendo despejado no bocal do motor',
  },
  {
    icon: 'clipboard',
    title: 'Revisão Preventiva',
    text: 'Mais segurança e tranquilidade.',
    details: ['Checklist completo do veículo', 'Freios, suspensão e iluminação', 'Relatório do que foi verificado'],
    photo: '/media/servicos/servico-revisao-preventiva.webp',
    alt: 'Mecânico da JF Oficina revisando o compartimento do motor',
  },
  {
    icon: 'filter',
    title: 'Filtros e Lubrificação',
    text: 'Proteção e desempenho.',
    details: ['Filtros de ar, combustível e cabine', 'Lubrificação de componentes', 'Peças de qualidade'],
    photo: '/media/servicos/servico-filtros-lubrificacao.webp',
    alt: 'Filtro de ar e filtro de óleo novos lado a lado',
  },
  {
    icon: 'engine',
    title: 'Diagnóstico Automotivo',
    text: 'Tecnologia para identificar problemas.',
    details: ['Leitura da central eletrônica', 'Análise de falhas antes de trocar peças', 'Orçamento claro'],
    photo: '/media/servicos/servico-diagnostico.webp',
    alt: 'Scanner de diagnóstico automotivo conectado ao veículo',
  },
  {
    icon: 'tools',
    title: 'Manutenção',
    text: 'Serviços e cuidados para o seu veículo.',
    details: ['Freios, discos e pastilhas', 'Suspensão e direção', 'Manutenção corretiva em geral'],
    photo: '/media/servicos/servico-manutencao.webp',
    alt: 'Mãos com luvas ajustando disco e pinça de freio',
  },
];

export const pillars = [
  {
    title: 'Tecnologia',
    text: 'Scanner automotivo e equipamentos atualizados para encontrar a causa do problema, não só o sintoma.',
  },
  {
    title: 'Desempenho',
    text: 'Motor bem lubrificado e regulado entrega mais resposta, gasta menos e dura mais.',
  },
  {
    title: 'Segurança',
    text: 'Freios, pneus e suspensão revisados com rigor, para proteger você e a sua família.',
  },
  {
    title: 'Sempre',
    text: 'Orçamento claro antes do serviço e acompanhamento depois: confiança que move você.',
  },
] as const;

export const steps = [
  { title: 'Agende', text: 'Chame no WhatsApp, escolha o melhor horário e conte o que o carro está sentindo.' },
  { title: 'Diagnóstico', text: 'Avaliamos o veículo e apresentamos o orçamento. Nada é feito sem a sua aprovação.' },
  { title: 'Execução', text: 'Serviço feito com peças de qualidade, ferramentas adequadas e cuidado com o seu carro.' },
  { title: 'Entrega', text: 'Você recebe o carro com tudo explicado e o lembrete da próxima revisão.' },
] as const;
