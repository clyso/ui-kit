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
    'Which is biggest, and by how much: buckets, pools or tenants ranked by one value. Give it `data`, each a `label` and a `value`; the largest comes first. With `series`, each row compares two to five values side by side. For change over time, `CLineChart`; for parts of one total, `CStackedBar`.',
  component: CBarChart,
  playgroundProps: { title: 'Storage by bucket · TiB', data: BUCKET_SIZES },
  playgroundNames: { data: 'buckets' },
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
      title: 'Grouped bars',
      description:
        '`series` names the values each row compares, two to five: a row’s `value` is then a list in that order, drawn as bars side by side under its name, and the header shows the names as a legend. Rows rank by the first value; `:sort="false"` keeps their order, as for the tiers here. A screen reader hears each value after its series’ name.',
      items: [],
      live: { component: BarGroups, source: barGroupsSource },
    },
    {
      title: 'The largest few, a fixed order, loading, empty',
      description:
        '`limit` keeps the largest rows (10 by default): put a link to the full list under the chart. `format` writes each value with its unit. `:sort="false"` keeps the order the items come in, for a scale with an order of its own (tiers, from hot to cold); a zero draws no bar. `loading` shows skeleton rows under the title while the first rows load. Press Reload to refresh: the rows stay, dimmed under a spinner, and the chart keeps its height. With no `data` it shows `emptyText`, or the `#empty` slot with the action that adds the first.',
      items: [],
      live: { component: BarLimit, source: barLimitSource },
    },
  ],
};
