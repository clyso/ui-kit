import { CSparkline } from '../../src';
import SparkCards from './live/SparkCards.vue';
import sparkCardsSource from './live/SparkCards.vue?raw';
import SparkTable from './live/SparkTable.vue';
import sparkTableSource from './live/SparkTable.vue?raw';
import type { ComponentDemo } from '../types';

export const cSparklineDemo: ComponentDemo = {
  name: 'CSparkline',
  summary:
    'A small line with no axes, labels or grid: the shape of a recent trend — rising, falling, steady, spiking — beside the number it belongs to. It answers “which way is this going?”, not “what was it at 13:00?”: for that, a line chart. Never on its own: the current value always sits next to it. `data` and `area` as Vuetify’s `v-sparkline` and Ant’s `TinyLine`.',
  component: CSparkline,
  playgroundProps: {
    data: [3, 4, 3.5, 5, 6, 5.5, 7, 6.5, 8],
    type: 'success',
  },
  playgroundStyle: 'width: 220px',
  examples: [
    {
      title: 'In a stat card',
      description:
        'In the card’s `#chart`, which sizes it: 28 px high, 44 px in a `lg` card, none in a `sm` one. It takes the card’s colour; the colour is what the trend means, not its direction — rising lag is red. `area` fills under the line, only for the one headline number. `min` and `max` fix the scale (0 to 12 workers); a `null` reading breaks the line rather than inventing a value. The line is hidden from screen readers: the delta beside it says what it means.',
      items: [],
      live: { component: SparkCards, source: sparkCardsSource },
    },
    {
      title: 'In a table column',
      description:
        '80 × 24 beside the value, to compare trends down the rows. The same 1.5 px line at every size. Left to itself the scale runs from the lowest reading to the highest, so a steady 1.1–1.3 looks as wild as a spike; `:min="0"` keeps a steady row steady.',
      items: [],
      live: { component: SparkTable, source: sparkTableSource },
    },
  ],
};
