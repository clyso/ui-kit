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
    'One bar split into the parts of a total: capacity by pool, objects by size. It answers "what is this total made of?". Two to five parts; the legend under it gives each one’s share, a hover the exact value. To rank items against each other, `CBarChart`.',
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
        '`type="sequence"` for parts with a natural order (sizes, ages): they stay in the order given, shaded from strong to light. The default `category` sorts largest first and folds the rest into "Other" (`otherText`), always last.',
      items: [],
      live: { component: StackKinds, source: stackKindsSource },
    },
    {
      title: 'Many parts, loading, empty',
      description:
        'With many parts the three largest keep their colours and the rest fold into one, last, named by `otherText`. `loading` shows a skeleton bar while the first totals load. Press Reload to refresh: the parts stay, dimmed under a spinner, and the chart keeps its height. With no `data` it shows `emptyText`, or the `#empty` slot with the action that adds the first.',
      items: [],
      live: { component: StackStates, source: stackStatesSource },
    },
  ],
};
