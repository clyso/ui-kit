import { CBottomBar } from '../../src';
import type { ComponentDemo } from '../types';

export const cBottomBarDemo: ComponentDemo = {
  name: 'CBottomBar',
  summary:
    'A bottom bar is the main navigation of an app on a phone: a row of two to five icons with labels at the bottom of the screen. Each item leads to one of the places the user visits most; the rest of the app stays in the menu drawer. Put it in the `bottombar` slot of `CLayout`. It is shown only on phones, and the page leaves room under it so nothing is hidden. Pass the places as `items`; each one either links to a page with `to` or emits `select` when tapped.',
  component: CBottomBar,
  frames: [
    {
      title: 'Phone',
      description:
        "An item with `to` is a link. It is highlighted on its own page and on every page below it; here Cluster is highlighted on `/clusters/7`. An item without `to` is a button that emits `select`; here AI opens a side pane. An item's `count` is shown on the corner of its icon and is hidden at 0. Use `countColor` `primary` for news and `warning` for something that waits for the user. `countLabel` tells screen readers what the number means.",
      width: 390,
      height: 720,
      query: 'path=/clusters/7',
    },
  ],
  examples: [],
};
