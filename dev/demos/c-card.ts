import { CCard } from '../../src';
import CardDashboard from './live/CardDashboard.vue';
import cardDashboardSource from './live/CardDashboard.vue?raw';
import CardLinks from './live/CardLinks.vue';
import cardLinksSource from './live/CardLinks.vue?raw';
import CardPlain from './live/CardPlain.vue';
import cardPlainSource from './live/CardPlain.vue?raw';
import CardRecent from './live/CardRecent.vue';
import cardRecentSource from './live/CardRecent.vue?raw';
import CardSnapshot from './live/CardSnapshot.vue';
import cardSnapshotSource from './live/CardSnapshot.vue?raw';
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
        '`strip`, the default, for the console: the `title` in a strip, a `meta` fact beside it and tools in `#extra` at its end. `flush` runs a table to the card’s edges.',
      items: [],
      live: { component: CardRecent, source: cardRecentSource },
    },
    {
      title: 'A dashboard',
      description:
        'Cards side by side, each a strip with its name, a fact, and a tag or a tool at its end. `#footer` sits under the content behind a rule: actions, a “View all”, a last-checked note. `loading` before the content has come puts skeleton lines in its place (Health checks). Once the content has been shown, `loading` keeps it in place, dimmed under a spinner, so the card keeps its height: press the refresh button on Pools.',
      items: [],
      live: { component: CardDashboard, source: cardDashboardSource },
    },
    {
      title: 'A card that leads somewhere',
      description:
        '`to` (a page of the app) or `href` makes the whole card a link. Nothing inside it may be a button then. `size="sm"` for a dense grid.',
      items: [],
      live: { component: CardLinks, source: cardLinksSource },
    },
    {
      title: 'For docs and marketing',
      description:
        '`variant="plain"` for docs and marketing: one tag or button in `#extra`, a `description` under the title. The description is one or two lines; `#description` takes markup.',
      items: [],
      live: { component: CardPlain, source: cardPlainSource },
    },
    {
      title: 'A snapshot of a cluster',
      description:
        'A card to paste into a postmortem or a chat: the cluster as `title`, its version in `meta`, its state as a `CTag` in `#extra`, the numbers in a `CDescriptionList`, and in `#footer` the command that made the view and when it was captured, in UTC.',
      items: [],
      live: { component: CardSnapshot, source: cardSnapshotSource },
    },
  ],
};
