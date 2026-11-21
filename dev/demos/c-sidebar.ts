import { CSidebar } from '../../src';
import type { ComponentDemo } from '../types';

export const cSidebarDemo: ComponentDemo = {
  name: 'CSidebar',
  summary:
    'The side menu, given as data: groups of rows with an icon, an address and an optional count. It folds to a rail of icons, and on a phone it is a drawer. It holds no text of its own: every label comes in through props, ready to translate.',
  component: CSidebar,
  frames: [
    {
      title: 'Open',
      description:
        'The current page is lit (here Clusters, and it stays lit on every page below `/clusters`). A grey number is a total; a filled chip counts what waits for you and disappears at 0. The Console group is `pinned` to the foot: pages that belong to no scope. Docs opens in a new tab.',
      height: 640,
      query: 'path=/clusters/7&breakpoint=600',
    },
    {
      title: 'Folded',
      description:
        'The fold control at the foot narrows the menu to 66 px. Only the width moves: the icons keep their place, the words fade, and each group title keeps its first letters. Point at the rail, or [[tab]] into it, and it opens over the page without moving it. The app stores the choice (`v-model:collapsed`).',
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
