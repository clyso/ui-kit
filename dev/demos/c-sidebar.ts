import { CSidebar } from '../../src';
import { FOLDING_MENU } from '../previews/menu';
import type { ComponentDemo } from '../types';

export const cSidebarDemo: ComponentDemo = {
  name: 'CSidebar',
  summary:
    'The side menu, given as data in `groups`: rows with an icon, an address and an optional count. A group with `collapsible` folds under its heading (`v-model:expandedKeys`). It folds to a rail of icons (`v-model:collapsed`), and on a phone it is a drawer. Every label comes in through props, ready to translate.',
  component: CSidebar,
  // Fleet and More fold here: click their headings.
  playgroundProps: { groups: FOLDING_MENU },
  playgroundNames: { groups: 'menu' },
  frames: [
    {
      title: 'Open',
      description:
        "The current page is marked (here Clusters, and it stays marked on every page below `/clusters`). A row’s `count` is a total; with `countStyle: 'chip'` it counts what waits for you and hides at 0. A group with `pinned` goes to the foot: here Console, pages that belong to no scope. Docs opens in a new tab.",
      height: 640,
      query: 'path=/clusters/7&breakpoint=600',
    },
    {
      title: 'Groups that fold',
      description:
        'A group with `collapsible` gets a chevron at the end of its heading: click the heading, or press [[enter]] or [[space]] on it, and its rows fold away; do it again and they open. `v-model:expandedKeys` holds the open groups; the app stores it to keep them across visits, and left out every group starts open. The group holding the current page opens itself: here the app stored no group open, and More opened for Alerts, at once as the page loaded; a group a later page opens slides. Console has no `collapsible` and stays open. On the rail every row shows.',
      height: 640,
      query: 'groups=collapsible&expanded=&path=/alerts&breakpoint=600',
    },
    {
      title: 'Folded',
      description:
        'The fold control at the foot narrows the menu to its icons. Point at the rail, or [[tab]] into it, and it opens over the page. The app stores the choice (`v-model:collapsed`).',
      height: 640,
      query: 'collapsed=1&path=/servers&breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        "A drawer over the page and the header, opened by the bar's menu button. It takes focus, and closes on [[esc]], on the dim page behind it, or when a row is chosen. Tap the menu button.",
      width: 390,
      height: 720,
    },
  ],
  examples: [],
};
