import { CSparkline } from '../../src';
import SparkCards from './live/SparkCards.vue';
import sparkCardsSource from './live/SparkCards.vue?raw';
import SparkTable from './live/SparkTable.vue';
import sparkTableSource from './live/SparkTable.vue?raw';
import type { ComponentDemo } from '../types';

export const cSparklineDemo: ComponentDemo = {
  name: 'CSparkline',
  summary:
    'A small line with no axes, labels or grid: the shape of a recent trend — rising, falling, steady, spiking — beside the number it belongs to. It answers “which way is this going?”, not “what was it at 13:00?”: for that, `CLineChart`. Never on its own: put the current value next to it. Pass the readings as `data`.',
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
        'Put it in a `CStatCard`’s `#chart`, which sizes it (a `sm` card shows none) and colours it by the card’s `color`: set that by what the trend means, not its direction. `area` fills under the line; keep it for the one headline number. `min` and `max` fix the scale (0 to 12 workers); a `null` reading breaks the line. Screen readers skip the line, so the card’s `delta` says what it means.',
      items: [],
      live: { component: SparkCards, source: sparkCardsSource },
    },
    {
      title: 'In a table column',
      description:
        'Beside each row’s value, to compare trends down the rows. Without `min` the scale runs from the lowest reading to the highest, so a steady 1.1–1.3 looks as wild as a spike; `:min="0"` keeps a steady row steady.',
      items: [],
      live: { component: SparkTable, source: sparkTableSource },
    },
  ],
};
