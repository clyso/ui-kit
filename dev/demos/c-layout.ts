import { CLayout } from '../../src';
import type { ComponentDemo } from '../types';

export const cLayoutDemo: ComponentDemo = {
  name: 'CLayout',
  summary:
    'The frame of the app: a header over a body of side menu and page, the footer at the bottom, and on a phone a bar floating at the foot of the screen. It only places what it is given; the bars and the menu are their own components.',
  component: CLayout,
  frames: [
    {
      title: 'Desktop',
      description:
        'The header scrolls away with the page; the menu sticks and grows up into the room it frees, its foot always 12 px off the bottom. The page keeps 24 px from the menu and the edge, and the footer sits at the bottom of a short page. The page is the one scroll container. Scroll inside the frame.',
      height: 560,
      query: 'breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        "Below the breakpoint (768 by default, the `breakpoint` prop moves it) the header sticks, the menu leaves the flow and opens as a drawer from the bar's menu button, and the bottom bar shows; the page keeps room under it. Tap the menu button.",
      width: 390,
      height: 720,
    },
    {
      title: 'Without a menu',
      description:
        'Leave the `sidebar` slot out, for a first run with nothing to navigate yet, or a sign-in page.',
      height: 420,
      query: 'sidebar=off&breakpoint=600',
    },
  ],
  examples: [],
};
