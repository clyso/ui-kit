import { CLayout } from '../../src';
import type { ComponentDemo } from '../types';

export const cLayoutDemo: ComponentDemo = {
  name: 'CLayout',
  summary:
    'The layout is the frame of the whole app. It puts the top bar, the side menu, the page and the footer in their places, and switches to a phone layout on narrow screens. Use it once, at the root of the app, and put each part in its slot: `header` (a `CHeader`), `sidebar` (a `CSidebar`), the page in the default slot, `footer` (a `CFooter`) and `bottombar` (a `CBottomBar`, shown only on a phone). The `breakpoint` prop sets the window width below which the phone layout starts.',
  component: CLayout,
  frames: [
    {
      title: 'Desktop',
      description:
        'On a wide screen the header scrolls away with the page, and the menu stays in view. On a short page the footer stays at the bottom of the screen. Scroll inside the frame to see it.',
      height: 560,
      query: 'breakpoint=600',
    },
    {
      title: 'A menu that slides over the page',
      description:
        'Give the `CSidebar` `:collapsed-width="0"`, and the page takes the full width: the menu slides in over it from the tab at its left edge and closes on a pick, a click outside or [[esc]]. Bind `v-model:collapsed` and save it to keep the user’s choice. Press the tab to try it.',
      height: 560,
      query: 'collapsedWidth=0&breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        'When the window is narrower than the breakpoint (768 px by default, set with the `breakpoint` prop), the layout changes. The header stays at the top, the menu becomes a drawer that the menu button in the header opens, and the bottom bar appears. The page keeps space free under the bottom bar so that nothing is hidden behind it. Tap the menu button to try it.',
      width: 390,
      height: 720,
    },
    {
      title: 'Without a menu',
      description:
        'Leave out the `sidebar` slot when there is nothing to navigate to, for example on a sign-in page or the first start of the app. The page then takes the full width.',
      height: 420,
      query: 'sidebar=off&breakpoint=600',
    },
  ],
  examples: [],
};
