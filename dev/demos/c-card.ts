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
    'A card is a framed box that holds one section of a page, such as the details of a cluster, a list of pools or the recent tasks. Use cards to split a console page or an overview into clear parts; to let the user move and resize the cards, put them in a `CDashboard`. Give the card a name with `title`, put the content in the default slot, buttons or a tag in the `#extra` slot at the end of the head, and actions in the `#footer` slot. Every part is optional. The default `variant`, `strip`, is made for the console; use `plain` on docs and marketing pages. With `to` or `href`, the whole card becomes a link.',
  component: CCard,
  children: '10,018 servers · 160 drives · 3 pools',
  playgroundStyle: 'width: min(420px, 100%)',
  playgroundProps: { title: 'Inventory', meta: '3 sites' },
  examples: [
    {
      title: 'A card in the console',
      description:
        'The default `strip` variant is made for the console. The `title` sits in a strip at the top of the card, with a short fact from `meta` beside it and tools from the `#extra` slot at its end. With `flush`, the content (here a table) runs to the edges of the card, without padding.',
      items: [],
      live: { component: CardRecent, source: cardRecentSource },
    },
    {
      title: 'Cards side by side',
      description:
        'Cards in a grid make an overview page. Each card here has a name, a short fact, and a tag or a tool at the end of its head. The `#footer` slot sits under the content, behind a line; use it for actions, a “View all” link, or a note on when the data was last checked. When `loading` is set before the content has arrived, skeleton lines stand in its place (see Health checks). When the content has already been shown, `loading` keeps it in place, dimmed under a spinner, so the card keeps its height: press the refresh button on Pools to see it. For cards that the user can move and resize, use `CDashboard`.',
      items: [],
      live: { component: CardDashboard, source: cardDashboardSource },
    },
    {
      title: 'A card as a link',
      description:
        'With `to` (a page of the app) or `href` (any address), the whole card becomes a link. Do not put buttons or other controls inside such a card. `size="sm"` makes the head lower and the padding smaller, for a dense grid.',
      items: [],
      live: { component: CardLinks, source: cardLinksSource },
    },
    {
      title: 'Plain cards for docs and marketing',
      description:
        '`variant="plain"` is made for docs and marketing pages: the card has padding all round, and its title is a heading. Put at most one tag or button in `#extra`. `description` adds one or two lines under the title; when the text needs markup, such as bold words or a link, use the `#description` slot instead.',
      items: [],
      live: { component: CardPlain, source: cardPlainSource },
    },
    {
      title: 'A snapshot of a cluster',
      description:
        'A card that shows the state of a cluster at one moment, to paste into a postmortem or a chat. The name of the cluster is the `title`, its version is in `meta`, and its state is a `CTag` in `#extra`. The numbers are in a `CDescriptionList`. The `#footer` shows the command that produced this view and the time it was captured, in UTC.',
      items: [],
      live: { component: CardSnapshot, source: cardSnapshotSource },
    },
  ],
};
