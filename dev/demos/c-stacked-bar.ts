import { CStackedBar } from '../../src';
import { POOLS } from './chart-data';
import StackStates from './live/StackStates.vue';
import stackStatesSource from './live/StackStates.vue?raw';
import StackKinds from './live/StackKinds.vue';
import stackKindsSource from './live/StackKinds.vue?raw';
import type { ComponentDemo } from '../types';

export const cStackedBarDemo: ComponentDemo = {
  name: 'CStackedBar',
  summary:
    'A stacked bar is one bar split into coloured parts that together make a total, such as used capacity by pool or objects by size. It shows what a total is made of and how big each part is. Use it for two to five parts. The legend under the bar gives the share of each part in percent, and hovering a part shows its exact value. To rank items against each other, use `CBarChart`. Pass the parts in `data`, each with a `label` and a `value`. By default the parts are sorted from largest to smallest, and when there are more than four, the smallest are combined into one "Other" part.',
  component: CStackedBar,
  playgroundProps: {
    title: 'Capacity by pool · 1.4 PiB used',
    data: POOLS,
  },
  playgroundNames: { data: 'pools' },
  playgroundStyle: 'width: 100%; max-width: 480px',
  examples: [
    {
      title: 'Ordered ranges',
      description:
        'Use `type="sequence"` for parts that have a natural order, such as size or age ranges. The parts stay in the order you give and are shaded in one colour, from strong to light. The default type, `category`, sorts the parts from largest to smallest and combines the smallest into one "Other" part (named by `otherText`), which always comes last.',
      items: [],
      live: { component: StackKinds, source: stackKindsSource },
    },
    {
      title: 'Many parts, loading and empty',
      description:
        'When there are more than four parts, the three largest keep their own colours, and the rest are combined into one grey part at the end, named by `otherText`. While the first data loads, `loading` shows a grey placeholder bar (a skeleton). Press Reload to see a refresh: the parts stay on screen, dimmed under a spinner, and the chart keeps its height. When there are no parts, the chart shows `emptyText`, or the content of the `#empty` slot, such as a `CResult` with a button that adds the first item.',
      items: [],
      live: { component: StackStates, source: stackStatesSource },
    },
  ],
};
