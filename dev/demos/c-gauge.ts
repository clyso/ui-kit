import { CGauge } from '../../src';
import GaugeStates from './live/GaugeStates.vue';
import gaugeStatesSource from './live/GaugeStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cGaugeDemo: ComponentDemo = {
  name: 'CGauge',
  summary:
    'A gauge is a ring that fills up to show one value as a share of a known maximum, such as used capacity, memory or a quota. Use one to four gauges in a row for the key figures of a page; inside a table row, use `CProgress` instead. Set `value` and `max`, a `label` that says what is measured, and a `sub` line with the value in its unit. The ring marks the zone above `threshold` (80% of `max` by default), and the value turns red when it goes past it.',
  component: CGauge,
  playgroundProps: {
    label: 'Storage used',
    value: 847,
    max: 1322,
    sub: '847 / 1322 TiB',
  },
  examples: [
    {
      title: 'States and exact values',
      description:
        'The memory gauge is over its threshold, so its value is red. `:value="null"` means there is no reading: the gauge says "no data", never 0%. `details` lists exact values in a tooltip that opens on hover or keyboard focus. While the first reading loads, set `loading`, and the ring says so. Press Reload to see a refresh: the ring stays, dimmed, a spinner takes the place of the number, and the gauge keeps its size.',
      items: [],
      live: { component: GaugeStates, source: gaugeStatesSource },
    },
  ],
};
