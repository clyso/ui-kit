import { plural } from '../../../src';
import type { UiText } from '../ui';

const text: UiText = {
  home: 'CLYSO UI Kit, Startseite',
  overview: 'Übersicht',
  guides: 'Leitfäden',
  changelog: 'Changelog',
  components: 'Komponenten',
  search: 'Suchen',
  searchKit: 'Kit durchsuchen',
  theme: 'Theme',
  density: 'Dichte',
  language: 'Sprache',
  notReviewed: 'Noch nicht geprüft',
  toReview: 'Zu prüfen',
  noPage: (route: string) => `Keine Seite namens ${route}`,
  noPageDescription:
    'Vielleicht wurde sie umbenannt. Nutzen Sie die Suche, oder kehren Sie zur Startseite zurück.',
  startPage: 'Startseite',
  playground: 'Playground',
  props: 'Props',
  code: 'Code',
  hideCode: 'Code ausblenden',
  slot: 'Slot',
  leftOut: 'nicht gesetzt',
  theSet: 'Das Set',
  api: {
    prop: 'Prop',
    type: 'Typ',
    default: 'Standardwert',
    description: 'Beschreibung',
    event: 'Event',
    payload: 'Payload',
    slot: 'Slot',
    props: 'Props',
    field: 'Feld',
    required: 'Erforderlich',
    events: 'Events',
    slots: 'Slots',
  },
  start: {
    main: 'Hauptnavigation',
    lead: 'Die Komponenten der Speicherkonsolen von CLYSO – nach dem Designsystem gebaut und in jedem Theme und jeder Dichte einsatzbereit.',
    getStarted: 'Erste Schritte',
    browse: 'Komponenten ansehen',
    findAnywhere: 'Oder finden Sie eine von überall aus mit',
    facts: {
      components: (count: number) =>
        plural('de', count, { one: 'Komponente', other: 'Komponenten' }),
      themes: (count: number) =>
        plural('de', count, { one: 'Theme', other: 'Themes' }),
      densities: (count: number) =>
        plural('de', count, { one: 'Dichte', other: 'Dichten' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Alle ${count} Komponenten des Kits, geordnet nach ihrem Zweck. Öffnen Sie eine, um ihren Playground, alle Zustände und den Code jedes Beispiels zu sehen.`,
    label: 'Komponente finden',
    placeholder: 'Komponente finden: Button, CSelect, Upload…',
    planned: 'Geplant',
    none: (query: string) => `Keine Komponente namens „${query}“`,
    noneDescription:
      'Versuchen Sie ein kürzeres Wort oder den Code-Namen, z. B. CSelect oder CUploadDrop.',
    showAll: 'Alle anzeigen',
  },
  groups: {
    Config: 'Konfiguration',
    General: 'Allgemein',
    Layout: 'Layout',
    Navigation: 'Navigation',
    'Data Entry': 'Dateneingabe',
    'Data Display': 'Datenanzeige',
    Charts: 'Diagramme',
    Feedback: 'Feedback',
    Patterns: 'Muster',
    Other: 'Sonstiges',
  },
};

export default text;
