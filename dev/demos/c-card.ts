import { CCard } from '../../src';
import CardDashboard from './live/CardDashboard.vue';
import cardDashboardSource from './live/CardDashboard.vue?raw';
import CardLinks from './live/CardLinks.vue';
import cardLinksSource from './live/CardLinks.vue?raw';
import CardPlain from './live/CardPlain.vue';
import cardPlainSource from './live/CardPlain.vue?raw';
import CardRecent from './live/CardRecent.vue';
import cardRecentSource from './live/CardRecent.vue?raw';
import type { ComponentDemo } from '../types';

export const cCardDemo: ComponentDemo = {
  name: 'CCard',
  summary:
    'A box around one thing or one section of a page: a cluster, its pools, the recent tasks. Give it a `title`, put the content in the default slot, tools in `#extra` and actions in `#footer`; every part is optional. `strip` for the console, `plain` for docs. With `to` or `href` the whole card is a link.',
  component: CCard,
  children: '10,018 servers · 160 drives · 3 pools',
  playgroundStyle: 'width: min(420px, 100%)',
  playgroundProps: { title: 'Inventory', meta: '3 sites' },
  examples: [
    {
      title: 'The console’s card',
      description:
        '`strip`, the default: a 44 px strip with the name in small capitals, a `meta` fact beside it, and tools in `#extra` at its end. A page holds a dozen of these, so the name stays small and the content leads; the fixed strip lines neighbours up. `flush` runs a table to the edges.',
      items: [],
      live: { component: CardRecent, source: cardRecentSource },
    },
    {
      title: 'A dashboard',
      description:
        'Cards side by side, each a strip with its name, a fact, and a tag or a tool at its end. `#footer` sits under the content behind a rule: actions, a “View all”, a last-checked note. `loading` puts skeleton lines in the content while it refreshes: press the refresh button.',
      items: [],
      live: { component: CardDashboard, source: cardDashboardSource },
    },
    {
      title: 'A card that leads somewhere',
      description:
        '`to` (a page of the app) or `href` makes the whole card a link: its frame firms and it lifts on hover, and it takes the focus. Nothing inside it may be a button then. `size="sm"` for a dense grid.',
      items: [],
      live: { component: CardLinks, source: cardLinksSource },
    },
    {
      title: 'For docs and marketing',
      description:
        '`plain`: padded, the title in the display font, one tag or button in `#extra`. The description is one or two lines; `#description` takes markup.',
      items: [],
      live: { component: CardPlain, source: cardPlainSource },
    },
  ],
};
