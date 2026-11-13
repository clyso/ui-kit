import { CSearchList } from '../../src';
import { CLUSTERS } from './select-data';
import SearchListCard from './live/SearchListCard.vue';
import searchListCardSource from './live/SearchListCard.vue?raw';
import SearchListSwitcher from './live/SearchListSwitcher.vue';
import searchListSwitcherSource from './live/SearchListSwitcher.vue?raw';
import type { ComponentDemo } from '../types';

export const cSearchListDemo: ComponentDemo = {
  name: 'CSearchList',
  summary:
    'A search field over a list of rows to pick from: a cluster switcher, the body of the [[mod+k]] palette. The rows are a select’s options, groups and all. The focus stays in the field; [[up]] [[down]] walk a cursor through the rows and [[enter]] picks one. It has no frame of its own: it fills a popover, a dialog or a card.',
  component: CSearchList,
  playgroundStyle: 'width: min(360px, 100%)',
  playgroundProps: { options: CLUSTERS, modelValue: 'production' },
  examples: [
    {
      title: 'In a card',
      description:
        'The label and the description are searched. A group keeps its heading while one of its rows matches. `v-model` puts a tick on the current row, and the cursor starts there.',
      items: [],
      live: { component: SearchListCard, source: searchListCardSource },
    },
    {
      title: 'In a popover',
      description:
        'The usual place: a switcher. `select` fires on a click or [[enter]]. `filter` replaces the search, and `v-model:query` gives the typing to an app that searches on its server.',
      items: [],
      live: { component: SearchListSwitcher, source: searchListSwitcherSource },
    },
  ],
};
