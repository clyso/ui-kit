import { CResult } from '../../src';
import ResultInCard from './live/ResultInCard.vue';
import resultInCardSource from './live/ResultInCard.vue?raw';
import ResultPage from './live/ResultPage.vue';
import resultPageSource from './live/ResultPage.vue?raw';
import ResultSection from './live/ResultSection.vue';
import resultSectionSource from './live/ResultSection.vue?raw';
import ResultSizes from './live/ResultSizes.vue';
import resultSizesSource from './live/ResultSizes.vue?raw';
import ResultSlots from './live/ResultSlots.vue';
import resultSlotsSource from './live/ResultSlots.vue?raw';
import ResultSmall from './live/ResultSmall.vue';
import resultSmallSource from './live/ResultSmall.vue?raw';
import type { ComponentDemo } from '../types';

export const cResultDemo: ComponentDemo = {
  name: 'CResult',
  summary:
    'One block for every outcome where content would be: empty, no results, an error, a success. `title` names what happened, `description` gives the cause the user can act on, and `#actions` offers one next step. While content loads, use `CSkeleton` instead.',
  component: CResult,
  playgroundProps: {
    title: 'No tasks yet',
    description: 'Tasks you start on this cluster show up here.',
    icon: 'clock',
  },
  examples: [
    {
      title: 'Sizes',
      description:
        '`size` fits the height of the block the result stands in: `xs` a dropdown or a small widget, `sm` a table, a card or a panel, `md` a section, `lg` a whole page. Every part scales with it: the icon or `illustration`, the title, the text, `meta` and the buttons, which take the result’s size by themselves (`xs` buttons in `xs`, `md` on `lg`); a `size` on a button still wins. In `xs` and `sm` the buttons stand side by side, in `md` and `lg` one under the other.',
      items: [],
      live: { component: ResultSizes, source: resultSizesSource },
    },
    {
      title: 'In a dropdown and a small widget',
      description:
        '`size="xs"` where room is short. A select draws one itself when nothing matches (type “oslo”); a small widget with nothing to show gets one with an `illustration`. The title alone is often enough.',
      items: [],
      live: { component: ResultSmall, source: resultSmallSource },
    },
    {
      title: 'Inside a table, a card or a panel',
      description:
        '`size="sm"` inside a table, a card or a panel. When filters hide everything, repeat them in the default slot and offer to clear them in `#actions`.',
      items: [],
      live: { component: ResultInCard, source: resultInCardSource },
    },
    {
      title: 'A section that failed, or finished',
      description:
        'The default size. `color="error"` says what failed and why, with the request ID in `meta`; `success` for a result the user waited for. The icon follows the type.',
      items: [],
      live: { component: ResultSection, source: resultSectionSource },
    },
    {
      title: 'A page that is empty as a whole',
      description:
        '`size="lg"`: the first screen a new user sees. `illustration` puts a picture in place of the icon.',
      items: [],
      live: { component: ResultPage, source: resultPageSource },
    },
    {
      title: 'Markup in the title and the text',
      description:
        'The `#title` slot takes a link, the default slot bold names. `level` sets the title’s heading level (here `2`, a section of its own). Actions go one under the other: the main button, then a `link` button.',
      items: [],
      live: { component: ResultSlots, source: resultSlotsSource },
    },
  ],
};
