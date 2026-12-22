/**
 * Páginas individuais de serviço (/troca-de-oleo, /revisao-preventiva …).
 * Conteúdo informativo e geral: não cita preços, prazos, garantias, marcas ou
 * certificações que a JF não tenha confirmado. Os serviços são os mesmos do carrossel da Home.
 */
export type ServiceFaq = { q: string; a: string };

export type ServicePageData = {
  slug: string;
  /** índice correspondente em serviceSlides (foto e ícone do carrossel) */
  slide: number;
  name: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  intro: string[];
  includesTitle: string;
  includes: string[];
  whenTitle: string;
  when: string[];
  benefits: { title: string; text: string }[];
  faqs: ServiceFaq[];
  whatsappMessage: string;
  related: string[];
};

export const servicePages: ServicePageData[] = [
  {
    slug: 'troca-de-oleo',
    slide: 0,
    name: 'Troca de óleo',
    metaTitle: 'Troca de Óleo e Filtro em Mauá | JF Oficina',
    metaDescription:
      'Troca de óleo e filtro de óleo no Jardim Itapark, em Mauá. Lubrificante na especificação do fabricante e conferência de níveis. Orçamento pelo WhatsApp.',
    h1: 'Troca de óleo em Mauá',
    lead: 'Óleo na especificação do fabricante, filtro novo e conferência de níveis, no Jardim Itapark.',
    intro: [
      'O óleo do motor reduz o atrito entre as peças, ajuda a controlar a temperatura e carrega para o filtro as impurezas da combustão. Com o tempo e a quilometragem ele perde essas propriedades, e o motor passa a trabalhar com menos proteção.',
      'Na JF Oficina, a troca de óleo segue a especificação indicada pelo fabricante do seu veículo (viscosidade e norma do lubrificante) e inclui a troca do filtro de óleo e a conferência dos demais níveis.',
    ],
    includesTitle: 'O que verificamos na troca de óleo',
    includes: [
      'Óleo na viscosidade e na norma indicadas no manual do veículo',
      'Troca do filtro de óleo',
      'Conferência dos níveis do motor e de outros fluidos',
      'Verificação visual de vazamentos aparentes',
    ],
    whenTitle: 'Quando trocar o óleo',
    when: [
      'Na quilometragem ou no prazo indicados no manual do proprietário, o que vier primeiro',
      'Antes, se o carro roda em uso severo: trajetos curtos, trânsito pesado, poeira ou reboque',
      'Quando a luz de pressão do óleo acender no painel (pare o carro e procure atendimento)',
      'Se o nível baixar entre as trocas ou o óleo estiver muito escuro e espesso na vareta',
    ],
    benefits: [
      { title: 'Motor protegido', text: 'Lubrificação correta reduz o desgaste interno e o risco de danos caros.' },
      { title: 'Funcionamento mais suave', text: 'Óleo em boas condições ajuda o motor a trabalhar com menos atrito.' },
      { title: 'Manutenção em dia', text: 'Respeitar os intervalos do fabricante ajuda a conservar o veículo.' },
    ],
    faqs: [
      {
        q: 'De quanto em quanto tempo devo trocar o óleo?',
        a: 'O intervalo é definido pelo fabricante e aparece no manual do proprietário, em quilômetros e em meses. Em uso severo, como trajetos curtos e trânsito pesado, o manual costuma indicar intervalos menores. Se tiver dúvida, envie o modelo e o ano do carro pelo WhatsApp.',
      },
      {
        q: 'Preciso trocar o filtro de óleo junto?',
        a: 'Sim, a troca do filtro de óleo faz parte do serviço. O filtro retém as impurezas que o óleo recolhe e, saturado, deixa de filtrar corretamente.',
      },
      {
        q: 'Qual óleo vocês usam?',
        a: 'Usamos o óleo com a viscosidade e a norma indicadas pelo fabricante do seu veículo. Essa informação está no manual e é conferida antes da troca.',
      },
      {
        q: 'Como peço um orçamento de troca de óleo?',
        a: 'Pelo WhatsApp: informe o modelo, o ano e a motorização do carro. A JF responde com o orçamento e o melhor horário para atendimento.',
      },
    ],
    whatsappMessage: 'Olá! Gostaria de um orçamento de troca de óleo e filtro.',
    related: ['filtros-e-lubrificacao', 'revisao-preventiva'],
  },
  {
    slug: 'revisao-preventiva',
    slide: 1,
    name: 'Revisão preventiva',
    metaTitle: 'Revisão Preventiva de Veículos em Mauá | JF Oficina',
    metaDescription:
      'Revisão preventiva automotiva no Jardim Itapark, em Mauá: checklist de freios, suspensão, iluminação e fluidos. Agende sua revisão pelo WhatsApp.',
    h1: 'Revisão preventiva de veículos em Mauá',
    lead: 'Checklist completo para rodar com tranquilidade e evitar surpresas no caminho.',
    intro: [
      'A revisão preventiva é a inspeção periódica dos itens que mais se desgastam com o uso. O objetivo é encontrar o problema no começo, quando o reparo costuma ser mais simples, antes que ele deixe o carro parado.',
      'Na JF Oficina, a revisão segue um checklist do veículo e, ao final, você recebe a explicação do que foi verificado e do que precisa de atenção. Nenhum serviço é feito sem a sua aprovação.',
    ],
    includesTitle: 'Itens do checklist',
    includes: [
      'Freios: pastilhas, discos e fluido',
      'Suspensão e direção',
      'Iluminação e sinalização',
      'Níveis de óleo, arrefecimento e outros fluidos',
      'Relatório do que foi verificado',
    ],
    whenTitle: 'Quando fazer a revisão',
    when: [
      'Nos intervalos do plano de manutenção do manual do proprietário',
      'Antes de viagens longas',
      'Na compra de um carro usado',
      'Quando surgir ruído, vibração ou mudança no comportamento do veículo',
    ],
    benefits: [
      { title: 'Mais segurança', text: 'Freios, suspensão e iluminação em ordem protegem você e quem está com você.' },
      { title: 'Menos imprevistos', text: 'Problemas identificados cedo tendem a evitar panes no meio do caminho.' },
      { title: 'Orçamento claro', text: 'Você sabe o que foi verificado e decide o que fazer antes de qualquer serviço.' },
    ],
    faqs: [
      {
        q: 'O que é verificado na revisão preventiva?',
        a: 'Freios, suspensão e direção, iluminação, níveis de fluidos e outros itens de desgaste. Ao final, a JF explica o que foi verificado e o que precisa de atenção.',
      },
      {
        q: 'A revisão preventiva substitui a revisão da concessionária?',
        a: 'Para manter a garantia de fábrica, confira no manual e no contrato de garantia as regras do fabricante. A revisão preventiva da JF segue os itens do plano de manutenção indicado para o seu veículo.',
      },
      {
        q: 'Vocês fazem algum serviço sem avisar?',
        a: 'Não. Depois da avaliação, você recebe o orçamento e nada é feito sem a sua aprovação.',
      },
      {
        q: 'Como agendar uma revisão automotiva?',
        a: 'Envie uma mensagem pelo WhatsApp com o modelo e o ano do carro e o melhor dia para você.',
      },
    ],
    whatsappMessage: 'Olá! Gostaria de agendar uma revisão preventiva.',
    related: ['diagnostico-automotivo', 'manutencao-automotiva'],
  },
  {
    slug: 'filtros-e-lubrificacao',
    slide: 2,
    name: 'Filtros e lubrificação',
    metaTitle: 'Troca de Filtros e Lubrificação em Mauá | JF Oficina',
    metaDescription:
      'Troca de filtros de óleo, ar, combustível e cabine e lubrificação de componentes no Jardim Itapark, em Mauá. Solicite seu orçamento pelo WhatsApp.',
    h1: 'Troca de filtros e lubrificação em Mauá',
    lead: 'Filtros de ar, combustível e cabine e lubrificação de componentes para proteger o motor.',
    intro: [
      'Cada filtro do carro tem uma função: o de óleo retém impurezas do lubrificante, o de ar impede que poeira chegue ao motor, o de combustível protege o sistema de alimentação e o de cabine filtra o ar que entra no habitáculo.',
      'Filtros saturados prejudicam o funcionamento do veículo. Na JF Oficina, os filtros são substituídos conforme a indicação do fabricante e as condições de uso do carro.',
    ],
    includesTitle: 'O que inclui',
    includes: [
      'Filtro de óleo',
      'Filtro de ar do motor',
      'Filtro de combustível',
      'Filtro de cabine (ar-condicionado)',
      'Lubrificação de componentes',
    ],
    whenTitle: 'Sinais de que os filtros precisam de atenção',
    when: [
      'Prazo ou quilometragem do manual atingidos',
      'Uso frequente em ruas de terra ou com muita poeira',
      'Mau cheiro ou fluxo fraco no ar-condicionado (filtro de cabine)',
      'Perda de rendimento do motor',
    ],
    benefits: [
      { title: 'Proteção do motor', text: 'Ar e combustível filtrados reduzem a entrada de impurezas.' },
      { title: 'Desempenho preservado', text: 'Filtros em dia ajudam o motor a manter o rendimento.' },
      { title: 'Ar mais limpo na cabine', text: 'O filtro de cabine retém poeira e partículas do ar que você respira.' },
    ],
    faqs: [
      {
        q: 'Preciso trocar todos os filtros ao mesmo tempo?',
        a: 'Não necessariamente. Cada filtro tem um intervalo próprio no manual. Na avaliação, a JF indica quais estão no prazo de troca.',
      },
      {
        q: 'O filtro de óleo é trocado em toda troca de óleo?',
        a: 'Sim, na JF a troca do filtro de óleo faz parte da troca de óleo.',
      },
      {
        q: 'O filtro de cabine faz diferença?',
        a: 'Sim. Ele filtra o ar que entra pelo sistema de ventilação e ar-condicionado. Saturado, reduz o fluxo de ar e pode causar mau cheiro.',
      },
    ],
    whatsappMessage: 'Olá! Gostaria de um orçamento de troca de filtros e lubrificação.',
    related: ['troca-de-oleo', 'revisao-preventiva'],
  },
  {
    slug: 'diagnostico-automotivo',
    slide: 3,
    name: 'Diagnóstico automotivo',
    metaTitle: 'Diagnóstico Automotivo com Scanner em Mauá | JF Oficina',
    metaDescription:
      'Diagnóstico automotivo com scanner no Jardim Itapark, em Mauá: leitura da central eletrônica e análise de falhas antes de trocar peças. Fale pelo WhatsApp.',
    h1: 'Diagnóstico automotivo em Mauá',
    lead: 'Leitura da central eletrônica e análise da falha antes de trocar qualquer peça.',
    intro: [
      'Os carros atuais registram na central eletrônica códigos de falha dos sensores e sistemas. Com o scanner automotivo, esses códigos são lidos e servem de ponto de partida para a análise.',
      'O código indica onde procurar, mas não substitui a avaliação técnica. Na JF Oficina, a leitura do scanner é combinada com a inspeção do veículo para encontrar a causa do problema, e não apenas o sintoma, antes de apresentar o orçamento.',
    ],
    includesTitle: 'Como funciona o diagnóstico',
    includes: [
      'Leitura da central eletrônica com scanner automotivo',
      'Análise das falhas registradas',
      'Inspeção dos componentes relacionados',
      'Orçamento claro antes de qualquer troca de peça',
    ],
    whenTitle: 'Quando fazer um diagnóstico',
    when: [
      'Luz de injeção ou outra luz de alerta acesa no painel',
      'Motor falhando, oscilando ou com perda de força',
      'Aumento repentino no consumo de combustível',
      'Dificuldade para dar partida',
    ],
    benefits: [
      { title: 'Causa identificada', text: 'A análise busca a origem da falha antes de substituir componentes.' },
      { title: 'Sem troca desnecessária', text: 'Trocar peças sem diagnóstico pode não resolver e sair mais caro.' },
      { title: 'Decisão informada', text: 'Você recebe o orçamento e decide o que será feito.' },
    ],
    faqs: [
      {
        q: 'A luz da injeção acendeu. Posso continuar rodando?',
        a: 'Depende da falha. Se a luz piscar ou o motor perder força, evite rodar e procure atendimento. Se estiver acesa e o carro funcionando normalmente, faça o diagnóstico o quanto antes.',
      },
      {
        q: 'O scanner diz exatamente qual peça trocar?',
        a: 'Não. O código de falha indica o sistema ou o sensor envolvido. A causa é confirmada na inspeção técnica, que pode apontar fiação, conector ou outro componente.',
      },
      {
        q: 'O diagnóstico com scanner serve para qualquer carro?',
        a: 'Veículos com injeção eletrônica possuem central com registro de falhas. Envie o modelo e o ano pelo WhatsApp para confirmar o atendimento do seu carro.',
      },
    ],
    whatsappMessage: 'Olá! Gostaria de fazer um diagnóstico automotivo com scanner.',
    related: ['revisao-preventiva', 'manutencao-automotiva'],
  },
  {
    slug: 'manutencao-automotiva',
    slide: 4,
    name: 'Manutenção automotiva',
    metaTitle: 'Manutenção Automotiva em Mauá: Freios e Suspensão | JF Oficina',
    metaDescription:
      'Manutenção automotiva no Jardim Itapark, em Mauá: freios, discos e pastilhas, suspensão, direção e manutenção corretiva. Orçamento pelo WhatsApp.',
    h1: 'Manutenção automotiva em Mauá',
    lead: 'Freios, suspensão, direção e manutenção corretiva para o seu veículo.',
    intro: [
      'A manutenção automotiva cobre os reparos e substituições de componentes que se desgastam com o uso, como pastilhas e discos de freio, amortecedores, buchas e terminais de direção.',
      'Na JF Oficina, o veículo é avaliado antes do serviço e você recebe o orçamento com o que precisa ser feito. O trabalho é executado com peças de qualidade e ferramentas adequadas.',
    ],
    includesTitle: 'Serviços de manutenção',
    includes: ['Freios: discos e pastilhas', 'Suspensão e direção', 'Manutenção corretiva em geral'],
    whenTitle: 'Sinais de que o carro precisa de manutenção',
    when: [
      'Chiado, ruído metálico ou pedal de freio diferente do normal',
      'Carro puxando para um lado ou volante vibrando',
      'Batidas ou barulhos na suspensão ao passar em buracos',
      'Qualquer mudança no comportamento do veículo',
    ],
    benefits: [
      { title: 'Segurança', text: 'Freios e suspensão em ordem são essenciais para dirigir com controle.' },
      { title: 'Conforto', text: 'Suspensão e direção revisadas deixam o carro mais estável.' },
      { title: 'Transparência', text: 'Orçamento apresentado antes, com o que precisa ser feito.' },
    ],
    faqs: [
      {
        q: 'Meu freio está fazendo barulho. É perigoso?',
        a: 'Ruídos no freio podem indicar desgaste das pastilhas ou dos discos. Como envolve segurança, o ideal é avaliar o quanto antes.',
      },
      {
        q: 'Vocês fazem orçamento antes do serviço?',
        a: 'Sim. O veículo é avaliado, o orçamento é apresentado e nada é feito sem a sua aprovação.',
      },
      {
        q: 'Como solicitar um orçamento de manutenção?',
        a: 'Pelo WhatsApp: conte o que o carro está apresentando e informe o modelo e o ano.',
      },
    ],
    whatsappMessage: 'Olá! Gostaria de um orçamento de manutenção automotiva.',
    related: ['diagnostico-automotivo', 'revisao-preventiva'],
  },
];

export const servicePageBySlug = (slug: string) => servicePages.find((s) => s.slug === slug);
export const servicePageBySlide = (i: number) => servicePages.find((s) => s.slide === i);
