import { CLayout } from '../../src';
import type { ComponentDemo } from '../types';

export const cLayoutDemo: ComponentDemo = {
  name: 'CLayout',
  summary:
    'The frame of the app. It places what its slots get: `header` (a `CHeader`), `sidebar` (a `CSidebar`), the page in the default slot, `footer` (a `CFooter`) and, on a phone, `bottombar` (a `CBottomBar`).',
  component: CLayout,
  frames: [
    {
      title: 'Desktop',
      description:
        'The header scrolls away with the page; the menu stays in view. The footer sits at the bottom of a short page. Scroll inside the frame.',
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
