import { CSparkline } from '../../src';
import SparkCards from './live/SparkCards.vue';
import sparkCardsSource from './live/SparkCards.vue?raw';
import SparkTable from './live/SparkTable.vue';
import sparkTableSource from './live/SparkTable.vue?raw';
import type { ComponentDemo } from '../types';

export const cSparklineDemo: ComponentDemo = {
  name: 'CSparkline',
  summary:
    'A sparkline is a small line chart without axes, labels or grid. It shows the shape of a recent trend (rising, falling, steady or spiking) next to the number it belongs to. Use it to show which way a value is going; to read exact values at a given time, use `CLineChart`. Always show the current value next to it: the sparkline itself gives no numbers, and screen readers skip it. Pass the readings in `data`, and set `color` by what the trend means.',
  component: CSparkline,
  playgroundProps: {
    data: [3, 4, 3.5, 5, 6, 5.5, 7, 6.5, 8],
    color: 'success',
  },
  playgroundStyle: 'width: 220px',
  examples: [
    {
      title: 'In a stat card',
      description:
        'Put the sparkline in the `#chart` slot of a `CStatCard`. The card sets its size (a card with `size="sm"` does not show it) and gives it the card’s `color`. Choose that colour by what the trend means, not by its direction. `area` fills the space under the line; use it only for the one headline number. `min` and `max` fix the scale, here from 0 to 12 workers. A `null` reading leaves a gap in the line. Screen readers skip the line, so let the card’s `delta` say what the trend means.',
      items: [],
      live: { component: SparkCards, source: sparkCardsSource },
    },
    {
      title: 'In a table column',
      description:
        'Put a sparkline next to the value in each row, so that readers can compare the trends down the column. Without `min`, each scale runs from the lowest reading to the highest, so a steady row between 1.1 and 1.3 looks as jumpy as a real spike. `:min="0"` starts every scale at zero and keeps a steady row flat.',
      items: [],
      live: { component: SparkTable, source: sparkTableSource },
    },
  ],
};
