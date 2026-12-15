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
    'Collapse transition animates a block of the page as it opens and closes: its height slides, so the content below moves smoothly instead of jumping. Use it for anything that appears in place, such as a “Show details” block, a panel under a toggle, or a message under a field. Wrap the block in it and switch `show`. It has no button, label or frame of its own: add them yourself. While closed, the content is not rendered. `disabled` turns off the animation, for a change the user did not make.',
  component: CCollapseTransition,
  scene: CollapseScene,
  children:
    'Placement groups are rebalanced across 14 OSDs. Recovery runs at low priority, so client traffic keeps its share of the disks.',
  playgroundStyle: 'width: 480px',
  examples: [
    {
      title: 'Show details',
      description:
        "A short summary is always visible, and the rest opens above the toggle. The toggle is a `link` button with `disclosure`, which sets `aria-expanded` and turns its chevron, and with `aria-controls` set to the transition's `id`. Put the block's margin on the transition, so the margin also collapses when the block closes.",
      items: [],
      live: { component: CollapseDetails, source: detailsSource },
    },
    {
      title: 'Rows that open one at a time',
      description:
        'A list of findings, where each row opens in place to explain what to do. Store the key of the one open row, so opening a row closes the row that was open before.',
      items: [],
      live: { component: CollapseRows, source: rowsSource },
    },
    {
      title: 'Open state set when the page loads',
      description:
        "Sometimes the open state arrives after the first render, for example from a choice the app saved or from the router's first navigation. Set `disabled` for that one change: the block appears at once, and nothing slides while the page loads. When the user clicks later, the block still slides. `CSidebar` uses this to open the group that contains the current page.",
      items: [],
      live: { component: CollapseRestored, source: restoredSource },
    },
  ],
};
