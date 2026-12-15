import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, accueil',
  overview: 'Vue d’ensemble',
  guides: 'Guides',
  changelog: 'Journal des modifications',
  components: 'Composants',
  search: 'Rechercher',
  searchKit: 'Rechercher dans le kit',
  theme: 'Thème',
  density: 'Densité',
  language: 'Langue',
  notReviewed: 'Pas encore vérifié',
  toReview: 'À vérifier',
  noPage: (route: string) => `Aucune page nommée ${route}`,
  noPageDescription:
    'Elle a peut-être été renommée. Cherchez-la avec la recherche ou revenez à l’accueil.',
  startPage: 'Page d’accueil',
  playground: 'Playground',
  props: 'Props',
  code: 'Code',
  hideCode: 'Masquer le code',
  slot: 'slot',
  leftOut: 'non défini',
  theSet: 'Le jeu d’icônes',
  api: {
    prop: 'Prop',
    type: 'Type',
    default: 'Par défaut',
    description: 'Description',
    event: 'Événement',
    payload: 'Données transmises',
    slot: 'Slot',
    props: 'Props',
    field: 'Champ',
    required: 'Obligatoire',
    events: 'Événements',
    slots: 'Slots',
  },
  start: {
    main: 'Principal',
    lead: 'Les composants des consoles de stockage CLYSO, conformes au design system et prêts pour tous les thèmes et toutes les densités.',
    getStarted: 'Commencer',
    browse: 'Parcourir les composants',
    findAnywhere: 'Ou cherchez-en un depuis n’importe quelle page avec',
    facts: {
      components: (count: number) =>
        plural('fr', count, { one: 'composant', other: 'composants' }),
      themes: (count: number) =>
        plural('fr', count, { one: 'thème', other: 'thèmes' }),
      densities: (count: number) =>
        plural('fr', count, { one: 'densité', other: 'densités' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Les ${count} composants du kit, classés par usage. Ouvrez-en un pour accéder à son playground, à tous ses états et au code de chaque exemple.`,
    label: 'Trouver un composant',
    placeholder: 'Trouver un composant : bouton, CSelect, import…',
    planned: 'Prévu',
    none: (query: string) => `Aucun composant nommé « ${query} »`,
    noneDescription:
      'Essayez un mot plus court ou le nom dans le code : CSelect, CUploadDrop.',
    showAll: 'Tout afficher',
  },
  groups: {
    Config: 'Configuration',
    General: 'Général',
    Layout: 'Layout',
    Navigation: 'Navigation',
    'Data Entry': 'Saisie de données',
    'Data Display': 'Affichage de données',
    Charts: 'Graphiques',
    Feedback: 'Feedback',
    Patterns: 'Patterns',
    Other: 'Autres',
  },
};

export default text;
