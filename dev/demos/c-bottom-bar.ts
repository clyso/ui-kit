import { CBottomBar } from '../../src';
import type { ComponentDemo } from '../types';

export const cBottomBarDemo: ComponentDemo = {
  name: 'CBottomBar',
  summary:
    "On a phone, the few places a user goes most, two to five, in a capsule floating at the foot of the screen; the rest of the app is in the menu drawer. Put it in `CLayout`'s `bottombar` slot: it shows on a phone only, and the page keeps room under it.",
  component: CBottomBar,
  frames: [
    {
      title: 'Phone',
      description:
        "A `to` item is a link, lit on its page and every page below it (here Cluster, on `/clusters/7`); an item with no page is a button that emits `select` (AI opens a pane). A count sits on the icon's corner: `accent` for news, `warning` for what waits on the reader, read out by its `countLabel`, hidden at 0. The page fades out under the bar.",
      width: 390,
      height: 720,
      query: 'path=/clusters/7',
    },
  ],
  examples: [],
};
