import { CBarChart } from '../../src';
import { BUCKET_SIZES } from './chart-data';
import BarFocus from './live/BarFocus.vue';
import barFocusSource from './live/BarFocus.vue?raw';
import type { ComponentDemo } from '../types';

export const cBarChartDemo: ComponentDemo = {
  name: 'CBarChart',
  summary:
    'Which is biggest, and by how much: buckets, pools or tenants ranked by one value. Horizontal bars so long names stay readable, the value printed at each end, largest first. For change over time, `CLineChart`; for parts of one total, `CStackedBar`.',
  component: CBarChart,
  playgroundProps: { title: 'Storage by bucket · TiB', items: BUCKET_SIZES },
  playgroundNames: { items: 'buckets' },
  playgroundStyle: 'width: 100%; max-width: 560px',
  examples: [
    {
      title: 'Calling one out, and a limit',
      description:
        '`focus` mutes every bar but one, to point at an item in context. `max` makes a full bar a quota or a limit instead of the largest value. A row with `href` is a link to its item; `limit` (10 by default) keeps the ten largest — link to the full table for the rest.',
      items: [],
      live: { component: BarFocus, source: barFocusSource },
    },
  ],
};
