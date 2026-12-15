import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, inicio',
  overview: 'Vista general',
  guides: 'Guías',
  changelog: 'Registro de cambios',
  components: 'Componentes',
  search: 'Buscar',
  searchKit: 'Buscar en el kit',
  theme: 'Tema',
  density: 'Densidad',
  language: 'Idioma',
  notReviewed: 'Aún sin revisar',
  toReview: 'Por revisar',
  noPage: (route: string) => `No hay ninguna página llamada ${route}`,
  noPageDescription:
    'Puede que le hayan cambiado el nombre. Búscala con el buscador o vuelve al inicio.',
  startPage: 'Página de inicio',
  playground: 'Playground',
  props: 'Props',
  code: 'Código',
  hideCode: 'Ocultar código',
  slot: 'slot',
  leftOut: 'omitido',
  theSet: 'Todos los iconos',
  api: {
    prop: 'Prop',
    type: 'Tipo',
    default: 'Por defecto',
    description: 'Descripción',
    event: 'Evento',
    payload: 'Payload',
    slot: 'Slot',
    props: 'Props',
    field: 'Campo',
    required: 'Obligatorio',
    events: 'Eventos',
    slots: 'Slots',
  },
  start: {
    main: 'Principal',
    lead: 'Los componentes de las consolas de almacenamiento de CLYSO, creados según el sistema de diseño y listos para cualquier tema y densidad.',
    getStarted: 'Primeros pasos',
    browse: 'Ver los componentes',
    findAnywhere: 'O encuentra uno desde cualquier página con',
    facts: {
      components: (count: number) =>
        plural('es', count, { one: 'componente', other: 'componentes' }),
      themes: (count: number) =>
        plural('es', count, { one: 'tema', other: 'temas' }),
      densities: (count: number) =>
        plural('es', count, { one: 'densidad', other: 'densidades' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Todos los componentes del kit (${count} en total), agrupados según para qué sirven. Abre uno para ver su playground, todos sus estados y el código de cada ejemplo.`,
    label: 'Buscar un componente',
    placeholder: 'Busca un componente: botón, CSelect, subida…',
    planned: 'Previsto',
    none: (query: string) => `No hay ningún componente llamado “${query}”`,
    noneDescription:
      'Prueba con una palabra más corta o con el nombre en código: CSelect, CUploadDrop.',
    showAll: 'Mostrar todos',
  },
  groups: {
    Config: 'Configuración',
    General: 'General',
    Layout: 'Layout',
    Navigation: 'Navegación',
    'Data Entry': 'Entrada de datos',
    'Data Display': 'Visualización de datos',
    Charts: 'Gráficos',
    Feedback: 'Feedback',
    Patterns: 'Patrones',
    Other: 'Otros',
  },
};

export default text;
