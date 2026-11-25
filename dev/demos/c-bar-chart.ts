import { CBarChart } from '../../src';
import { BUCKET_SIZES } from './chart-data';
import BarLimit from './live/BarLimit.vue';
import barLimitSource from './live/BarLimit.vue?raw';
import BarFocus from './live/BarFocus.vue';
import barFocusSource from './live/BarFocus.vue?raw';
import type { ComponentDemo } from '../types';

export const cBarChartDemo: ComponentDemo = {
  name: 'CBarChart',
  summary:
    'Which is biggest, and by how much: buckets, pools or tenants ranked by one value. Give it `items`, each a `label` and a `value`; the largest comes first. For change over time, `CLineChart`; for parts of one total, `CStackedBar`.',
  component: CBarChart,
  playgroundProps: { title: 'Storage by bucket · TiB', items: BUCKET_SIZES },
  playgroundNames: { items: 'buckets' },
  playgroundStyle: 'width: 100%; max-width: 560px',
  examples: [
    {
      title: 'Calling one out, against a limit',
      description:
        '`focus` mutes every bar but one, to point at an item in context. `max` makes a full bar a quota or a limit instead of the largest value. A row with `to` (a page of the app) or `href` is a link to its item.',
      items: [],
      live: { component: BarFocus, source: barFocusSource },
    },
    {
      title: 'The largest few, a fixed order, loading, empty',
      description:
        '`limit` keeps the largest rows (10 by default): put a link to the full list under the chart. `format` writes each value with its unit. `:sort="false"` keeps the order the items come in, for a scale with an order of its own (tiers, from hot to cold); a zero draws no bar. `loading` shows skeleton rows under the title. With no `items` it shows `emptyText`, or the `#empty` slot with the action that adds the first.',
      items: [],
      live: { component: BarLimit, source: barLimitSource },
    },
  ],
};
