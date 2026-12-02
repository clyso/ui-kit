import { CSidebar } from '../../src';
import type { ComponentDemo } from '../types';

export const cSidebarDemo: ComponentDemo = {
  name: 'CSidebar',
  summary:
    'The side menu, given as data in `groups`: rows with an icon, an address and an optional count. It folds to a rail of icons (`v-model:collapsed`), and on a phone it is a drawer. Every label comes in through props, ready to translate.',
  component: CSidebar,
  frames: [
    {
      title: 'Open',
      description:
        "The current page is marked (here Clusters, and it stays marked on every page below `/clusters`). A row’s `count` is a total; with `countStyle: 'chip'` it counts what waits for you and hides at 0. A group with `pinned` goes to the foot: here Console, pages that belong to no scope. Docs opens in a new tab.",
      height: 640,
      query: 'path=/clusters/7&breakpoint=600',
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
