import { CGauge } from '../../src';
import GaugeStates from './live/GaugeStates.vue';
import gaugeStatesSource from './live/GaugeStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cGaugeDemo: ComponentDemo = {
  name: 'CGauge',
  summary:
    'One value against a known maximum: capacity used, memory, a quota. Set `value` and `max`, a `label` and a `sub` line; past `threshold` (80% by default) it shows as a danger. One to four in a row; in a table row use `CProgress`.',
  component: CGauge,
  playgroundProps: {
    label: 'Storage used',
    value: 847,
    max: 1322,
    sub: '847 / 1322 TiB',
  },
  examples: [
    {
      title: 'States, and exact values',
      description:
        'Memory is over the threshold. `:value="null"` is no reading: "no data", never 0%. `details` lists exact values in a tooltip that opens on hover or focus. `loading` while the first reading is on its way: the ring says so. Press Reload to refresh: the ring stays, dimmed, a spinner takes the number’s place, and the gauge keeps its size.',
      items: [],
      live: { component: GaugeStates, source: gaugeStatesSource },
    },
  ],
};
