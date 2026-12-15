import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, pagina iniziale',
  overview: 'Panoramica',
  guides: 'Guide',
  changelog: 'Changelog',
  components: 'Componenti',
  search: 'Cerca',
  searchKit: 'Cerca nel kit',
  theme: 'Tema',
  density: 'Densità',
  language: 'Lingua',
  notReviewed: 'Non ancora revisionato',
  toReview: 'Da revisionare',
  noPage: (route: string) => `Nessuna pagina chiamata ${route}`,
  noPageDescription:
    'Potrebbe essere stata rinominata. Trovala con la ricerca o torna all’inizio.',
  startPage: 'Pagina iniziale',
  playground: 'Playground',
  props: 'Props',
  code: 'Codice',
  hideCode: 'Nascondi codice',
  slot: 'slot',
  leftOut: 'non impostato',
  theSet: 'Il set',
  api: {
    prop: 'Prop',
    type: 'Tipo',
    default: 'Predefinito',
    description: 'Descrizione',
    event: 'Evento',
    payload: 'Payload',
    slot: 'Slot',
    props: 'Props',
    field: 'Campo',
    required: 'Obbligatorio',
    events: 'Eventi',
    slots: 'Slot',
  },
  start: {
    main: 'Principale',
    lead: 'I componenti delle console di storage di CLYSO, realizzati secondo il design system e pronti per ogni tema e densità.',
    getStarted: 'Inizia',
    browse: 'Sfoglia i componenti',
    findAnywhere: 'Oppure cercane uno da qualsiasi pagina con',
    facts: {
      components: (count: number) =>
        plural('it', count, { one: 'componente', other: 'componenti' }),
      themes: (count: number) =>
        plural('it', count, { one: 'tema', other: 'temi' }),
      densities: (count: number) =>
        plural('it', count, { one: 'densità', other: 'densità' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Tutti i componenti del kit, ${count} in tutto, raggruppati per uso. Aprine uno per vedere il playground, tutti gli stati e il codice di ogni esempio.`,
    label: 'Trova un componente',
    placeholder: 'Trova un componente: button, CSelect, upload…',
    planned: 'In programma',
    none: (query: string) => `Nessun componente chiamato “${query}”`,
    noneDescription:
      'Prova con una parola più corta o con il nome nel codice: CSelect, CUploadDrop.',
    showAll: 'Mostra tutti',
  },
  groups: {
    Config: 'Configurazione',
    General: 'Generale',
    Layout: 'Layout',
    Navigation: 'Navigazione',
    'Data Entry': 'Inserimento dati',
    'Data Display': 'Visualizzazione dati',
    Charts: 'Grafici',
    Feedback: 'Feedback',
    Patterns: 'Pattern',
    Other: 'Altro',
  },
};

export default text;
