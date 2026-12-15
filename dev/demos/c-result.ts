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
    'A result is a block with an icon, a title and a short text that stands where content would be when there is none to show: the list is empty, a search found nothing, loading failed, or a job succeeded. Every empty state in the kit is a `CResult`. `title` says what happened, `description` gives the reason the user can act on, and the `#actions` slot offers one next step. `size` fits the height of the block it stands in. While content is loading, use `CSkeleton` instead.',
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
        '`size` fits the height of the block the result stands in: `xs` for a dropdown or a small widget, `sm` for a table, a card or a panel, `md` for a section, and `lg` for a whole page. Every part scales with it: the icon or `illustration`, the title, the text, `meta` and the buttons. The buttons take the result’s size on their own (`xs` buttons in an `xs` result, `md` buttons in an `lg` result); a `size` set on a button still wins. In `xs` and `sm` the buttons stand side by side, in `md` and `lg` one under the other.',
      items: [],
      live: { component: ResultSizes, source: resultSizesSource },
    },
    {
      title: 'In a dropdown and a small widget',
      description:
        'Use `size="xs"` where space is short. A select shows one on its own when nothing matches (type “oslo”). Here a small widget with nothing to show has one with an `illustration`. The title alone is often enough.',
      items: [],
      live: { component: ResultSmall, source: resultSmallSource },
    },
    {
      title: 'Inside a table, a card or a panel',
      description:
        'Use `size="sm"` inside a table, a card or a panel. When filters hide everything, repeat the filters in the default slot and offer to clear them in `#actions`.',
      items: [],
      live: { component: ResultInCard, source: resultInCardSource },
    },
    {
      title: 'A section that failed or succeeded',
      description:
        'This is the default size. `color="error"` says what failed and why, with the request ID in `meta`. Use `success` for a result the user was waiting for. The icon follows the colour.',
      items: [],
      live: { component: ResultSection, source: resultSectionSource },
    },
    {
      title: 'An empty page',
      description:
        'Use `size="lg"` for the first screen a new user sees. `illustration` shows a picture in place of the icon.',
      items: [],
      live: { component: ResultPage, source: resultPageSource },
    },
    {
      title: 'Markup in the title and the text',
      description:
        'The `#title` slot can hold a link, and the default slot can hold names in bold. `level` sets the heading level of the title (here `2`, for a section of its own). The actions stand one under the other: the main button, then a `link` button.',
      items: [],
      live: { component: ResultSlots, source: resultSlotsSource },
    },
  ],
};
