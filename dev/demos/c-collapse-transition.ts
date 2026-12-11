import { CCollapseTransition } from '../../src';
import CollapseDetails from './live/CollapseDetails.vue';
import detailsSource from './live/CollapseDetails.vue?raw';
import CollapseRows from './live/CollapseRows.vue';
import rowsSource from './live/CollapseRows.vue?raw';
import CollapseRestored from './live/CollapseRestored.vue';
import restoredSource from './live/CollapseRestored.vue?raw';
import CollapseScene from './live/CollapseScene.vue';
import type { ComponentDemo } from '../types';

export const cCollapseTransitionDemo: ComponentDemo = {
  name: 'CCollapseTransition',
  summary:
    'Wrap a block that opens and closes in the flow of the page: `show` slides it open or shut, so what is below moves instead of jumping. Bring your own toggle, label and frame. Closed, the content is not rendered. `disabled` opens and closes it at once, for a change the reader did not make. In the playground the block sits between two rows; switch `show` under Props.',
  component: CCollapseTransition,
  scene: CollapseScene,
  children:
    'Placement groups are rebalanced across 14 OSDs. Recovery runs at low priority, so client traffic keeps its share of the disks.',
  playgroundStyle: 'width: 480px',
  examples: [
    {
      title: 'Show details',
      description:
        'A short summary, the rest opening above the toggle: a `link` button with `disclosure`, which sets `aria-expanded` and turns its chevron, and `aria-controls` with the transition’s `id`. Put the block’s margin on the transition, so it folds away too.',
      items: [],
      live: { component: CollapseDetails, source: detailsSource },
    },
    {
      title: 'Rows that open one at a time',
      description:
        'A list of findings, each opening in place to say what to do. Keep one open key, so opening a row closes the one before.',
      items: [],
      live: { component: CollapseRows, source: rowsSource },
    },
    {
      title: 'Opened by the page’s load',
      description:
        'When the open state arrives after the first render (a choice the app stored, the router’s first navigation), set `disabled` for that one change: the block is there at once, and nothing slides as the page appears. The reader’s own clicks still slide. `CSidebar` opens the group holding the current page this way.',
      items: [],
      live: { component: CollapseRestored, source: restoredSource },
    },
  ],
};
