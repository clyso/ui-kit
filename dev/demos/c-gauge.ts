import { CGauge } from '../../src';
import GaugeStates from './live/GaugeStates.vue';
import gaugeStatesSource from './live/GaugeStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cGaugeDemo: ComponentDemo = {
  name: 'CGauge',
  summary:
    'One value against a known maximum: capacity used, memory, a quota. A ring filling clockwise from 12 o’clock, the danger zone in pink past `threshold` (80%), the arc and number turning red once over it. One to four in a row; in a table row use `CProgress`.',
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
        'Over the threshold the arc and number turn red. `value: null` is no reading: an em dash and "no data", never 0%. With `details` the gauge is focusable and a hover or focus opens the tooltip with exact values, the arc thickening.',
      items: [],
      live: { component: GaugeStates, source: gaugeStatesSource },
    },
  ],
};
