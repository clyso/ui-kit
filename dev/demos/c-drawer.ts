import { CDrawer } from '../../src';
import DrawerScene from './live/DrawerScene.vue';
import DrawerAction from './live/DrawerAction.vue';
import drawerActionSource from './live/DrawerAction.vue?raw';
import DrawerDetails from './live/DrawerDetails.vue';
import drawerDetailsSource from './live/DrawerDetails.vue?raw';
import type { ComponentDemo } from '../types';

export const cDrawerDemo: ComponentDemo = {
  name: 'CDrawer',
  summary:
    'A panel from the right, over the whole window, to look at one thing without leaving the list: a row of a table, a cluster. The same head, spacing and buttons as the modal; the page stays in view under the scrim.',
  component: CDrawer,
  scene: DrawerScene,
  slotCode: '<CDescriptionList title="Overview">…</CDescriptionList>',
  playgroundProps: {
    title: 'Frankfurt',
    eyebrow: 'Cluster',
    description: '12 hosts · 2.4 PiB raw',
  },
  examples: [
    {
      title: 'A row’s details',
      description:
        'A clickable row opens it. The head holds the name — with a status tag beside it through `#title` —, one line of context and the close button; `eyebrow` says what kind of thing it is. The body scrolls under a head and a foot that stay. [[esc]], the close button or a click on the scrim closes it. Drag the left edge, which lights up under the pointer, to resize it, from 400 to 800 px and never past 60% of the window; double-click it for 480 again, or focus it and use [[left]] [[right]]. `v-model:width` keeps the width between openings. The foot holds the actions one under the other, as wide as the drawer, the main one first; a read-only drawer has none.',
      items: [],
      live: { component: DrawerDetails, source: drawerDetailsSource },
    },
    {
      title: 'Tabs and one main action',
      description:
        '`#tabs` sits under the head. A `#note` under the actions says what the main one will do before it is pressed. `persistent` while the action runs: [[esc]] and a click outside wait for it.',
      items: [],
      live: { component: DrawerAction, source: drawerActionSource },
    },
  ],
};
