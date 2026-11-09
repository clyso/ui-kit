import { CResult } from '../../src';
import ResultInCard from './live/ResultInCard.vue';
import resultInCardSource from './live/ResultInCard.vue?raw';
import ResultPage from './live/ResultPage.vue';
import resultPageSource from './live/ResultPage.vue?raw';
import ResultSection from './live/ResultSection.vue';
import resultSectionSource from './live/ResultSection.vue?raw';
import type { ComponentDemo } from '../types';

export const cResultDemo: ComponentDemo = {
  name: 'CResult',
  summary:
    'One block for every outcome where content would be: empty, no results, an error, a success. It names what happened, gives the cause the user can act on, and offers one next step. No apologies, no dead ends. Loading is not a result: that is a skeleton in the shape of the content.',
  component: CResult,
  children: 'Tasks you start on this cluster show up here.',
  playgroundProps: { title: 'No tasks yet', icon: 'clock' },
  examples: [
    {
      title: 'Inside a table, a card or a panel',
      description:
        '`size="sm"`. A quiet message: the title in the sans at 15 px, never louder than the page’s own title. When filters hide everything, repeat them and offer to clear them.',
      items: [],
      live: { component: ResultInCard, source: resultInCardSource },
    },
    {
      title: 'A section that failed, or finished',
      description:
        'The default size. `type="error"` says what failed and why, with the request ID in `meta`; `success` for a result the user waited for. The icon follows the type.',
      items: [],
      live: { component: ResultSection, source: resultSectionSource },
    },
    {
      title: 'A page that is empty as a whole',
      description:
        '`size="lg"`: the first screen a new user sees. The title takes the display font; `illustration` puts the design system’s picture in place of the icon, drawn for light and dark, in greys in high contrast.',
      items: [],
      live: { component: ResultPage, source: resultPageSource },
    },
  ],
};
