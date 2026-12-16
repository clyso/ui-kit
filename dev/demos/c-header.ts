import { CHeader } from '../../src';
import HeaderButtons from './live/HeaderButtons.vue';
import headerButtonsSource from './live/HeaderButtons.vue?raw';
import type { ComponentDemo } from '../types';

export const cHeaderDemo: ComponentDemo = {
  name: 'CHeader',
  summary:
    'The header is the bar across the top of the app, with the logo and the buttons that work on every page, such as an account menu or a theme switch. Put it in the `header` slot of a `CLayout`. You fill it through slots: `brand` for the logo at the start, `start` for content after the logo, `end` for switches and buttons at the end, and `sheet` for what does not fit in the bar on a phone. The header adds only two buttons of its own. The menu button opens the side menu on a phone. On a phone, the ⋮ button opens the `sheet`.',
  component: CHeader,
  frames: [
    {
      title: 'Desktop',
      description:
        'The `brand` slot sits at the start of the bar and the `end` slot at the end. On a wide screen the bar scrolls away with the page.',
      height: 280,
      query: 'breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        'On a phone the bar stays at the top of the screen. If the layout has a menu, the bar starts with the menu button, which opens the menu drawer. The `end` slot gets `mobile: true`, so the app can show there only what fits. Put the rest in the `sheet` slot: the ⋮ button opens it as a panel under the bar. Tap ⋮ to try it.',
      width: 390,
      height: 480,
    },
    {
      title: 'For signed-out pages',
      description:
        'Set `minimal` on pages where the user is not signed in yet. The bar is taller and has no menu button. Here it holds only the logo and, in the `end` slot, a language switch.',
      height: 280,
      query: 'bar=minimal&sidebar=off&breakpoint=600',
    },
  ],
  examples: [
    {
      title: 'Buttons at the end',
      description:
        'Put switches and buttons in the `end` slot as ghost buttons. A ghost button with text, such as the tenant or the account here, gets the side padding of an icon-only button, so every icon and word in the bar stands as far from the next.',
      items: [],
      live: { component: HeaderButtons, source: headerButtonsSource },
    },
  ],
};
