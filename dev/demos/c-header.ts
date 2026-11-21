import { CHeader } from '../../src';
import type { ComponentDemo } from '../types';

export const cHeaderDemo: ComponentDemo = {
  name: 'CHeader',
  summary:
    "The bar across the top of the app: the brand at the start, the app's switches and buttons at the end. Inside the app it has no fill and no rule; the menu card under it does the framing. Its slots hold whatever the app needs there; it brings only the phone's menu button and ⋮.",
  component: CHeader,
  frames: [
    {
      title: 'Desktop',
      description:
        'Brand at the start, the `end` slot pushed to the end. The bar scrolls away with the page.',
      height: 280,
      query: 'breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        'The bar sticks to the top. With a menu in the layout it starts with the menu button, which opens the menu drawer. The `end` slot is told it is on a phone (`mobile`) and shows only what fits; whatever else the app gives the `sheet` slot sits under the ⋮, in a panel under the bar. Tap ⋮.',
      width: 390,
      height: 480,
    },
    {
      title: 'Minimal',
      description:
        'For signed-out pages: taller, the wordmark alone, and only what the `end` slot holds (here a language switch).',
      height: 280,
      query: 'bar=minimal&sidebar=off&breakpoint=600',
    },
  ],
  examples: [],
};
