import { plural } from '../../src';

/**
 * The playground's own words in English: its menu, headings, buttons and
 * search. A translation in `dev/i18n/<code>/ui.ts` gives each one.
 */
export const uiEn = {
  home: 'CLYSO UI Kit, home',
  overview: 'Overview',
  guides: 'Guides',
  changelog: 'Changelog',
  components: 'Components',
  search: 'Search',
  searchKit: 'Search the kit',
  theme: 'Theme',
  density: 'Density',
  language: 'Language',
  notReviewed: 'Not reviewed yet',
  toReview: 'To review',
  noPage: (route: string) => `No page called ${route}`,
  noPageDescription:
    'It may have been renamed. Find it with the search, or go back to the start.',
  startPage: 'Start page',
  playground: 'Playground',
  props: 'Props',
  code: 'Code',
  hideCode: 'Hide code',
  slot: 'slot',
  leftOut: 'left out',
  theSet: 'The set',
  api: {
    prop: 'Prop',
    type: 'Type',
    default: 'Default',
    description: 'Description',
    event: 'Event',
    payload: 'Payload',
    slot: 'Slot',
    props: 'Props',
    field: 'Field',
    required: 'Required',
    events: 'Events',
    slots: 'Slots',
  },
  start: {
    main: 'Main',
    lead: 'The components of CLYSO’s storage consoles: built to the design system, ready in every theme and density.',
    getStarted: 'Get started',
    browse: 'Browse components',
    findAnywhere: 'Or find one anywhere with',
    /** The start page's foot: the word after each count. */
    facts: {
      components: (count: number) =>
        plural('en', count, { one: 'component', other: 'components' }),
      themes: (count: number) =>
        plural('en', count, { one: 'theme', other: 'themes' }),
      densities: (count: number) =>
        plural('en', count, { one: 'density', other: 'densities' }),
    },
  },
  find: {
    lead: (count: number) =>
      `Every component of the kit, ${count} of them, by what it is for. Open one for its playground, every state and the code of each example.`,
    label: 'Find a component',
    placeholder: 'Find a component: button, CSelect, upload…',
    planned: 'Planned',
    none: (query: string) => `No component called “${query}”`,
    noneDescription:
      'Try a shorter word, or the code name: CSelect, CUploadDrop.',
    showAll: 'Show all',
  },
  /** The menu's groups, by their English title. */
  groups: {
    Config: 'Config',
    General: 'General',
    Layout: 'Layout',
    Navigation: 'Navigation',
    'Data Entry': 'Data Entry',
    'Data Display': 'Data Display',
    Charts: 'Charts',
    Feedback: 'Feedback',
    Patterns: 'Patterns',
    Other: 'Other',
  } as Record<string, string>,
};

export type UiText = typeof uiEn;
