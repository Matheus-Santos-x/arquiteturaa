// =============================================================================
// src/data/site.js — TODOS os textos, contatos, SEO e configurações editáveis
// -----------------------------------------------------------------------------
// Site modelo de alto padrão para apresentar a escritórios de arquitetura.
// Ao adaptar para um cliente real, edite apenas este arquivo e atualize as
// meta tags estáticas e JSON-LD correspondentes no index.html.
// Regra: nunca inventar nomes de arquitetos, CAU, prêmios ou números de obras.
// =============================================================================

export const MOBILE_BREAKPOINT = 960; // Mesmo limite do CSS (@media (max-width: 959px))

export const BRAND = {
  name: 'Atelier Terras',
  tagline: 'Arquitetura & Interiores',
  // Preencher com dados reais do escritório ao publicar para um cliente:
  city: 'São Paulo · SP',
  address: 'Atendimento com hora marcada · Endereço sob consulta',
  mapsUrl: '', // Cole aqui o link do Google Maps quando houver endereço real
  instagramHandle: '@atelierterras',
  instagramUrl: 'https://instagram.com/',
  // WhatsApp somente números com DDI + DDD (ex.: '5511999999999')
  whatsappNumber: '5511999999999',
  whatsappDefaultMessage:
    'Olá! Vi a apresentação do site de arquitetura e gostaria de conversar sobre um projeto.',
};

export function buildWhatsAppUrl(message = BRAND.whatsappDefaultMessage) {
  const clean = BRAND.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export const SEO = {
  siteName: 'Atelier Terras — Arquitetura & Interiores',
  title: 'Atelier Terras | Arquitetura Residencial e Interiores de Alto Padrão',
  description:
    'Projetos residenciais autorais, arquitetura orgânica em pedra e madeira, interiores e acompanhamento técnico do terreno à entrega.',
  url: 'https://arquiteturaa.ematheus455.workers.dev', // Trocar pelo domínio final
  ogImage: '/images/og-capa.webp',
};

export const NAV_LINKS = [
  { label: 'Visão', href: '#visao' },
  { label: 'Luz Solar', href: '#luz' },
  { label: 'Da Planta', href: '#da-planta' },
  { label: 'Comparar', href: '#comparar' },
  { label: 'Estudos', href: '#obras' },
  { label: 'Processo', href: '#processo' },
];

export const HERO = {
  eyebrow: 'Arquitetura Residencial · Alto Padrão',
  title: 'Arquitetura que nasce do terreno',
  subtitle:
    'Cada casa começa na leitura silenciosa do lote, da luz natural e dos materiais orgânicos. Role para ver o terreno ganhar forma.',
  bodyMobile:
    'Do terreno cru à casa pronta em pedra e madeira. Role devagar para ver a obra nascer.',
  ctaLabel: 'Conversar sobre um projeto',
  scrollHint: 'Role para construir',
};

export const VIDEO_1 = {
  id: 'terreno',
  desktopDir: '/frames/v1',
  mobileDir: '/frames/v1-mobile',
  desktopCount: 96,
  mobileCount: 57,
  ariaLabel:
    'Sequência arquitetônica interativa controlada pelo scroll mostrando uma residência em pedra natural, madeira e vidro sendo construída a partir do terreno vazio até a casa completa com piscina e paisagismo.',
  stages: [
    {
      at: 0.0,
      showCaption: false,
      code: '01',
      label: 'O terreno',
      phrase: 'Tudo começa na escuta do lote.',
    },
    {
      at: 0.22,
      showCaption: true,
      code: '02',
      label: 'Proporção e ritmo',
      phrase: 'Os primeiros traços organizam luz, sombra e horizonte.',
    },
    {
      at: 0.50,
      showCaption: true,
      code: '03',
      label: 'Pedra, madeira e água',
      phrase: 'Materiais naturais que aquecem a arquitetura contemporânea.',
    },
    {
      at: 0.80,
      showCaption: true,
      code: '04',
      label: 'Casa pronta para viver',
      phrase: 'Paisagismo, lareiras acesas e permanência em cada detalhe.',
    },
  ],
};

export const MANIFESTO = {
  eyebrow: 'Arquitetura padrão premium',
  tagline:
    'Projetamos casas com silêncio visual, matéria honesta e desenho feito para atravessar décadas.',
  intro:
    'Mais do que estética de fachada, uma residência autoral nasce do equilíbrio entre conforto térmico, iluminação natural e execução técnica precisa em cada ambiente.',
  bodyMobile:
    'Equilíbrio entre luz natural, conforto térmico e precisão construtiva em cada detalhe.',
  pillars: [
    {
      index: '01',
      title: 'Matéria que envelhece bem',
      text: 'Pedra natural, madeira maciça, concreto aparente e linho escolhidos pela textura real e pela durabilidade silenciosa ao longo dos anos.',
      bodyMobile: 'Pedra, madeira e acabamentos naturais escolhidos para durar.',
    },
    {
      index: '02',
      title: 'Implantação guiada pelo sol',
      text: 'Estudamos ventos dominantes, insolação e privacidade antes do primeiro traço para que cada vão funcione sem depender de artifícios.',
      bodyMobile: 'Orientação solar, ventilação cruzada e privacidade desde o estudo inicial.',
    },
    {
      index: '03',
      title: 'Compatibilização sem improviso',
      text: 'Arquitetura, interiores, luminotécnica e paisagismo pensados no mesmo desenho para evitar retrabalho e proteger o investimento da obra.',
      bodyMobile: 'Arquitetura, interiores e paisagismo integrados no mesmo executivo.',
    },
  ],
};

export const ESTUDO_SOLAR = {
  id: 'luz',
  eyebrow: 'Estudo de Luz Solar',
  title: 'Sinta a casa mudar ao longo do dia',
  subtitle:
    'Arraste o horário abaixo ou escolha um momento do dia para observar como beirais, pedra, madeira e luminotécnica reagem à trajetória do sol.',
  bodyMobile: 'Arraste o horário para ver a casa reagir do nascer do sol à noite.',
  dayImage: '/images/obra-fachada.webp',
  nightImage: '/images/obra-fachada-noite.webp',
  deepNightImage: '/images/obra-fachada-noite-profunda.webp',
  dayAlt: 'Residência sob iluminação solar diurna com destaque para pedra natural, madeira e piscina',
  nightAlt: 'A mesma residência ao entardecer e anoitecer sob iluminação arquitetônica quente interna, arandelas, piscina iluminada e lareiras acesas',
  presets: [
    {
      hour: 7.5,
      short: '07h30',
      label: 'Manhã',
      kelvin: '4.400 K',
      incidence: 'Sol rasante de leste · 24°',
      note: 'Luz fria e suave entra pela fachada social sem aquecer excessivamente os interiores.',
    },
    {
      hour: 12.5,
      short: '12h30',
      label: 'Sol alto',
      kelvin: '5.600 K',
      incidence: 'Zênite protegido · 76°',
      note: 'Os beirais em balanço sombreiam os vãos de vidro no pico de calor, preservando conforto térmico.',
    },
    {
      hour: 17.5,
      short: '17h30',
      label: 'Fim de tarde',
      kelvin: '3.200 K',
      incidence: 'Ângulo dourado · 18°',
      note: 'A luz baixa aquece a madeira ripada e a pedra travertino, alongando as sombras sobre o jardim.',
    },
    {
      hour: 21.0,
      short: '21h00',
      label: 'Noite',
      kelvin: '2.700 K',
      incidence: 'Luminotécnica indireta',
      note: 'Fitas embutidas em temperatura quente, piscina turquesa e lareira externa assumem o protagonismo.',
    },
  ],
};

export const VIDEO_2 = {
  id: 'planta',
  eyebrow: 'Do traço técnico ao espaço vivido',
  title: 'Da planta à casa iluminada',
  subtitle:
    'Role para ver o desenho milimetrado se erguer em ambientes mobiliados, cobertura e cena noturna.',
  bodyMobile:
    'Role para transformar a planta baixa técnica na casa completa iluminada.',
  desktopDir: '/frames/v2',
  mobileDir: '/frames/v2-mobile',
  desktopCount: 100,
  mobileCount: 60,
  ariaLabel:
    'Sequência arquitetônica interativa controlada pelo scroll mostrando uma planta baixa técnica em papel milimetrado se erguendo em maquete 3D com interiores iluminados, segundo pavimento e piscina noturna.',
  // Transição sincronizada com os quadros reais do Vídeo 2 (frame 01 #EFEEE5 -> frame 11 #000000)
  themeShift: {
    start: 0.04,
    end: 0.11,
    lightBg: [239, 238, 229],
    darkBg: [4, 4, 3],
  },
  stages: [
    {
      at: 0.0,
      showCaption: false,
      code: '01',
      label: 'Planta baixa',
      phrase: 'Cada linha define circulação, escala e conforto.',
    },
    {
      at: 0.20,
      showCaption: true,
      code: '02',
      label: 'Interiores e marcenaria',
      phrase: 'Os ambientes ganham profundidade, textura e luz quente.',
    },
    {
      at: 0.56,
      showCaption: true,
      code: '03',
      label: 'Segundo pavimento e cobertura',
      phrase: 'Claraboias, brises de madeira e proteção solar calculada.',
    },
    {
      at: 0.84,
      showCaption: true,
      code: '04',
      label: 'Atmosfera noturna',
      phrase: 'Piscina, deck e fogo integrados à rotina da família.',
    },
  ],
};

export const COMPARADOR = {
  eyebrow: 'Transformação Interativa',
  title: 'Arraste e compare o antes e o depois',
  subtitle:
    'Deslize o controle sobre a imagem para ver como a leitura natural do terreno se converte em residência completa.',
  bodyMobile: 'Arraste a barra sobre a imagem para comparar o terreno e a casa pronta.',
  ctaLabel: 'Quero transformar meu terreno',
  ctaMessage: 'Olá! Testei o comparador de antes e depois no site e quero conversar sobre meu terreno.',
  modes: [
    {
      id: 'terreno-casa',
      tab: 'Terreno × Casa pronta',
      beforeLabel: 'Terreno original',
      afterLabel: 'Residência pronta',
      beforeImage: '/images/comp-terreno.webp',
      afterImage: '/images/obra-fachada.webp',
      beforeAlt: 'Terreno original vazio com muro de pedra travertino antes da construção',
      afterAlt: 'Residência contemporânea pronta em pedra, madeira, vidro, piscina e paisagismo',
      caption: 'Implantação completa preservando a leitura natural do terreno e integrando lazer e jardim.',
    },
  ],
};

export const GALLERY = {
  eyebrow: 'Estudos de Arquitetura',
  title: 'Cada ângulo responde ao lugar',
  subtitle:
    'Explore diferentes camadas de um projeto residencial completo, da implantação diurna à cena noturna.',
  bodyMobile: 'Deslize para o lado para ver os estudos de fachada, interiores e lazer.',
  items: [
    {
      id: 'fachada-terrea',
      code: 'Estudo 01',
      title: 'Implantação em pedra e madeira',
      category: 'Arquitetura Residencial',
      image: '/images/obra-fachada.webp',
      alt: 'Fachada de residência contemporânea com muro de pedra travertino, madeira ripada, piscina e paisagismo completo',
      description:
        'Acesso em pedra natural, volume superior revestido em madeira quente e integração total com o espelho da piscina.',
      bodyMobile: 'Pedra travertino, madeira ripada e integração direta com o jardim.',
      ctaLabel: 'Solicitar projeto semelhante',
    },
    {
      id: 'corte-interiores',
      code: 'Estudo 02',
      title: 'Planta aberta e fluxos integrados',
      category: 'Interiores & Layout',
      image: '/images/obra-interiores.webp',
      alt: 'Corte isométrico da planta mostrando suítes, closet em madeira, escada central, cozinha com ilha e living integrado',
      description:
        'Setorização limpa entre área íntima reservada e área social ampla com marcenaria sob medida e circulação fluida.',
      bodyMobile: 'Setorização clara entre área social ampla e suítes reservadas.',
      ctaLabel: 'Conversar sobre interiores',
    },
    {
      id: 'volumetria-obra',
      code: 'Estudo 03',
      title: 'Balanços, vãos e telhado verde',
      category: 'Volumetria & Estrutura',
      image: '/images/obra-volumetria.webp',
      alt: 'Estudo volumétrico destacando beirais horizontais, cobertura verde e grandes panos de vidro na fachada',
      description:
        'Lajes horizontais que protegem os envidraçamentos do sol forte e cobertura verde que amplia o conforto térmico.',
      bodyMobile: 'Beirais de proteção solar, vãos amplos e cobertura verde.',
      ctaLabel: 'Falar sobre meu terreno',
    },
    {
      id: 'cena-noturna',
      code: 'Estudo 04',
      title: 'Luminotécnica e convivência externa',
      category: 'Iluminação & Lazer',
      image: '/images/obra-noturna.webp',
      alt: 'Vista noturna da residência com iluminação arquitetônica quente interna, deck de madeira, piscina iluminada e lareira externa',
      description:
        'Luz indireta em temperatura quente destacando a marcenaria, o deck de madeira e o estar de fogo junto à piscina.',
      bodyMobile: 'Iluminação quente indireta integrando interiores, deck e piscina.',
      ctaLabel: 'Agendar conversa técnica',
    },
  ],
};

export const PROCESS = {
  eyebrow: 'Método de Trabalho',
  title: 'Do primeiro encontro à obra acompanhada',
  subtitle:
    'Um percurso transparente em quatro etapas para acompanhar decisões, prazos e investimentos com previsibilidade.',
  bodyMobile: 'Quatro etapas claras do estudo inicial ao acompanhamento da obra.',
  steps: [
    {
      number: '01',
      title: 'Escuta e estudo do lote',
      text: 'Levantamento do terreno, análise solar, legislação local e definição do programa de necessidades da família.',
      bodyMobile: 'Leitura do terreno, sol, regras locais e rotina da família.',
    },
    {
      number: '02',
      title: 'Anteprojeto e visualização 3D',
      text: 'Definição de volumetria, plantas, paleta de materiais naturais e visualização tridimensional fiel antes de aprovar a forma final.',
      bodyMobile: 'Plantas, materiais naturais e visualização 3D antes da aprovação.',
    },
    {
      number: '03',
      title: 'Projeto executivo completo',
      text: 'Detalhamento técnico de marcenaria, iluminação, revestimentos e compatibilização com engenharia estrutural e instalações.',
      bodyMobile: 'Detalhamento técnico compatibilizado com engenharia e obra.',
    },
    {
      number: '04',
      title: 'Acompanhamento de obra',
      text: 'Visitas técnicas programadas, curadoria de acabamentos e suporte direto à execução para preservar a fidelidade do desenho.',
      bodyMobile: 'Visitas técnicas e suporte à obra para fidelidade ao desenho.',
    },
  ],
};

export const FAQ = {
  eyebrow: 'Dúvidas Frequentes',
  title: 'O que alinhamos antes de começar',
  ctaLabel: 'Tirar outra dúvida no WhatsApp',
  ctaMessage:
    'Olá! Li as dúvidas frequentes no site e gostaria de tirar uma questão sobre meu projeto.',
  items: [
    {
      question: 'Vocês atendem quem ainda está escolhendo o terreno?',
      answer:
        'Sim. Fazemos consultoria prévia de viabilidade para avaliar topografia, insolação, recuos e potencial construtivo antes da compra do lote.',
    },
    {
      question: 'O projeto inclui arquitetura, interiores e paisagismo?',
      answer:
        'Podemos desenvolver o pacote integrado ou etapas específicas conforme a necessidade. Trabalhar arquitetura e interiores juntos garante unidade visual e menos ajustes em obra.',
    },
    {
      question: 'Vocês atendem projetos fora da cidade sede?',
      answer:
        'Sim. As etapas de estudo, reuniões de apresentação e executivo acontecem em fluxo híbrido, com visitas presenciais programadas nos marcos principais do terreno e da obra.',
    },
    {
      question: 'Quanto tempo leva para desenvolver um projeto residencial completo?',
      answer:
        'O prazo varia conforme a metragem e o nível de detalhamento. Na primeira conversa apresentamos um cronograma realista dividido por entrega.',
    },
    {
      question: 'Como funciona o orçamento inicial?',
      answer:
        'Basta enviar no formulário abaixo o tipo de projeto, cidade e momento atual. Retornamos pelo WhatsApp para agendar uma conversa inicial e preparar a proposta técnica.',
    },
  ],
};

export const BRIEFING = {
  eyebrow: 'Início de Conversa',
  title: 'Vamos desenhar o seu espaço',
  subtitle:
    'Conte em poucas linhas sobre o seu terreno ou imóvel. Ao enviar, abrimos o WhatsApp com sua mensagem organizada.',
  bodyMobile: 'Preencha os dados essenciais para iniciar a conversa no WhatsApp.',
  projectTypes: [
    'Residência nova (do terreno)',
    'Arquitetura + Interiores completos',
    'Reforma residencial de alto padrão',
    'Interiores de apartamento ou casa',
    'Estudo de viabilidade de terreno',
  ],
  stages: [
    'Já tenho o terreno ou imóvel',
    'Estou avaliando terrenos',
    'Quero iniciar nos próximos 3 meses',
    'Planejando para o próximo semestre',
  ],
  submitLabel: 'Conversar sobre um projeto',
};

export const FOOTER = {
  note: 'Site modelo editável para apresentação a escritórios de arquitetura.',
  legal: 'Todos os direitos reservados.',
};
