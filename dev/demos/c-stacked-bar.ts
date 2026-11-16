import { CStackedBar } from '../../src';
import { POOLS } from './chart-data';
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
    items: POOLS,
  },
  playgroundNames: { items: 'pools' },
  playgroundStyle: 'width: 100%; max-width: 480px',
  examples: [
    {
      title: 'Ordered ranges',
      description:
        '`kind="sequence"` keeps the parts in their natural order — sizes, ages — in one colour from strong to light. The default `category` sorts largest first in the three series colours and folds the rest into one grey "Other", always last.',
      items: [],
      live: { component: StackKinds, source: stackKindsSource },
    },
  ],
};
