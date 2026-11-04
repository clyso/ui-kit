import { CCard } from '../../src';
import CardPlain from './live/CardPlain.vue';
import cardPlainSource from './live/CardPlain.vue?raw';
import CardRecent from './live/CardRecent.vue';
import cardRecentSource from './live/CardRecent.vue?raw';
import type { ComponentDemo } from '../types';

export const cCardDemo: ComponentDemo = {
  name: 'CCard',
  summary:
    'A bounded box for one thing or one section of a page. A border, never a shadow: shadows are for what floats. The card sets the type of its own parts, so every card’s title and description read the same; each part is optional, and a title alone is a card. The content goes in the default slot, built from the kit’s components.',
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
      title: 'For docs and marketing',
      description:
        '`plain`: padded, the title in the display font, one tag or button in `#extra`. The description is one or two lines; `#description` takes markup.',
      items: [],
      live: { component: CardPlain, source: cardPlainSource },
    },
  ],
};
