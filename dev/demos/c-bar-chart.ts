import { CBarChart } from '../../src';
import { BUCKET_SIZES } from './chart-data';
import BarLimit from './live/BarLimit.vue';
import barLimitSource from './live/BarLimit.vue?raw';
import BarFocus from './live/BarFocus.vue';
import barFocusSource from './live/BarFocus.vue?raw';
import BarGroups from './live/BarGroups.vue';
import barGroupsSource from './live/BarGroups.vue?raw';
import type { ComponentDemo } from '../types';

export const cBarChartDemo: ComponentDemo = {
  name: 'CBarChart',
  summary:
    'A bar chart compares items by size. Each row is one item with a bar, and the length of the bar shows its value, so the reader sees at once which item is the largest and by how much. Use it to rank buckets, pools or tenants by one value, such as the storage they use. For values that change over time, use `CLineChart`; to show the parts of one total, use `CStackedBar`. Pass the rows in `data`, each with a `label` and a `value`. The chart sorts the rows from largest to smallest and shows the first 10. To compare two to five values in each row, name them in `series`.',
  component: CBarChart,
  playgroundProps: { title: 'Storage by bucket · TiB', data: BUCKET_SIZES },
  playgroundNames: { data: 'buckets' },
  playgroundStyle: 'width: 100%; max-width: 560px',
  examples: [
    {
      title: 'One row highlighted, and a limit as the full bar',
      description:
        'Set `focus` to the key or label of one row to highlight it among the others: that row keeps its colour, and the other bars are muted. By default the largest value fills the whole bar. Set `max` to a quota or a limit, and a full bar then means that limit. A row with `to` (a page of the app) or `href` (any address) is a link to its item.',
      items: [],
      live: { component: BarFocus, source: barFocusSource },
    },
    {
      title: 'Grouped bars',
      description:
        'To compare several values in each row, list their names in `series`, two to five. Each row’s `value` is then an array with one number per series, in the same order. The chart draws these values as bars side by side under the row’s name, and the header shows the series names as a legend. The rows are sorted by their first value; `:sort="false"` keeps the order you give, as for the storage tiers here. A screen reader reads the series name before each value.',
      items: [],
      live: { component: BarGroups, source: barGroupsSource },
    },
    {
      title: 'Top rows, a fixed order, loading and empty',
      description:
        '`limit` sets how many rows the chart shows (10 by default); it keeps the largest. Put a link to the full list under the chart. `format` turns each value into text, for example with its unit. `:sort="false"` keeps the rows in the order you give, for items that have an order of their own, such as storage tiers from the fastest to the slowest. A row whose value is zero has no bar. While the first rows load, `loading` shows grey placeholder rows (a skeleton) under the title. Press Reload to see a refresh: the rows stay on screen, dimmed under a spinner, and the chart keeps its height. When there are no rows, the chart shows `emptyText`, or the content of the `#empty` slot, such as a `CResult` with a button that adds the first item.',
      items: [],
      live: { component: BarLimit, source: barLimitSource },
    },
  ],
};
