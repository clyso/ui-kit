import { CCollapseTransition } from '../../src';
import CollapseDetails from './live/CollapseDetails.vue';
import detailsSource from './live/CollapseDetails.vue?raw';
import CollapseRows from './live/CollapseRows.vue';
import rowsSource from './live/CollapseRows.vue?raw';
import CollapseScene from './live/CollapseScene.vue';
import type { ComponentDemo } from '../types';

export const cCollapseTransitionDemo: ComponentDemo = {
  name: 'CCollapseTransition',
  summary:
    'Opens and closes a block by sliding its height, so what is below moves smoothly instead of jumping. It draws nothing of its own: the toggle, the label and the frame belong to whatever uses it. Closed, the content is not rendered. In the playground the block sits between two rows; switch `show` under Props.',
  component: CCollapseTransition,
  scene: CollapseScene,
  children:
    'Placement groups are rebalanced across 14 OSDs. Recovery runs at low priority, so client traffic keeps its share of the disks.',
  playgroundStyle: 'width: 480px',
  examples: [
    {
      title: 'Show details',
      description:
        'A short summary with the rest behind a link. The toggle is an ordinary button with `aria-expanded` and `aria-controls`; the transition takes the `id` and the margin, and the margin folds with the height.',
      items: [],
      live: { component: CollapseDetails, source: detailsSource },
    },
    {
      title: 'Rows that open one at a time',
      description:
        'A list of findings, each opening in place to say what to do. Opening one closes the one before, so the list never grows past one open row.',
      items: [],
      live: { component: CollapseRows, source: rowsSource },
    },
  ],
};
