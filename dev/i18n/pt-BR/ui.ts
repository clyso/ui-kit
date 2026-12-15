import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, página inicial',
  overview: 'Visão geral',
  guides: 'Guias',
  changelog: 'Changelog',
  components: 'Componentes',
  search: 'Pesquisar',
  searchKit: 'Pesquisar no kit',
  theme: 'Tema',
  density: 'Densidade',
  language: 'Idioma',
  notReviewed: 'Ainda não revisado',
  toReview: 'A revisar',
  noPage: (route: string) => `Nenhuma página chamada ${route}`,
  noPageDescription:
    'Ela pode ter sido renomeada. Use a pesquisa para encontrá-la ou volte à página inicial.',
  startPage: 'Página inicial',
  playground: 'Playground',
  props: 'Props',
  code: 'Código',
  hideCode: 'Ocultar código',
  slot: 'slot',
  leftOut: 'não definida',
  theSet: 'O conjunto de ícones',
  api: {
    prop: 'Prop',
    type: 'Tipo',
    default: 'Padrão',
    description: 'Descrição',
    event: 'Evento',
    payload: 'Payload',
    slot: 'Slot',
    props: 'Props',
    field: 'Campo',
    required: 'Obrigatório',
    events: 'Eventos',
    slots: 'Slots',
  },
  start: {
    main: 'Principal',
    lead: 'Os componentes dos consoles de armazenamento da CLYSO, construídos sobre o design system e prontos para todos os temas e densidades.',
    getStarted: 'Primeiros passos',
    browse: 'Ver componentes',
    findAnywhere: 'Ou encontre um componente de qualquer página com',
    facts: {
      components: (count: number) =>
        plural('pt-BR', count, { one: 'componente', other: 'componentes' }),
      themes: (count: number) =>
        plural('pt-BR', count, { one: 'tema', other: 'temas' }),
      densities: (count: number) =>
        plural('pt-BR', count, { one: 'densidade', other: 'densidades' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Todos os ${count} componentes do kit, organizados por finalidade. Abra um para ver o playground, todos os estados e o código de cada exemplo.`,
    label: 'Encontrar um componente',
    placeholder: 'Encontre um componente: botão, CSelect, upload…',
    planned: 'Planejado',
    none: (query: string) => `Nenhum componente chamado “${query}”`,
    noneDescription:
      'Tente uma palavra mais curta ou o nome no código, como CSelect ou CUploadDrop.',
    showAll: 'Mostrar todos',
  },
  groups: {
    Config: 'Configuração',
    General: 'Geral',
    Layout: 'Layout',
    Navigation: 'Navegação',
    'Data Entry': 'Entrada de dados',
    'Data Display': 'Exibição de dados',
    Charts: 'Gráficos',
    Feedback: 'Feedback',
    Patterns: 'Padrões',
    Other: 'Outros',
  },
};

export default text;
