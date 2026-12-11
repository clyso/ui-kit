import { CHeatmap } from '../../src';
import { REPLICATION } from './chart-data';
import HeatmapStates from './live/HeatmapStates.vue';
import heatmapStatesSource from './live/HeatmapStates.vue?raw';
import HeatmapWeeks from './live/HeatmapWeeks.vue';
import heatmapWeeksSource from './live/HeatmapWeeks.vue?raw';
import type { ComponentDemo } from '../types';

export const cHeatmapDemo: ComponentDemo = {
  name: 'CHeatmap',
  summary:
    'Activity across two time scales — day × hour, week × day — to see busy and quiet periods, not exact values. Give it `data` with `rowLabels` and `columnLabels`; hover a cell, or focus the map and use the arrow keys, for its value. For exact comparisons, `CBarChart`.',
  component: CHeatmap,
  playgroundProps: {
    title: 'Replication volume · last 7 days · GiB',
    data: REPLICATION,
  },
  playgroundNames: { data: 'replication' },
  playgroundStyle: 'width: 100%; max-width: 640px',
  examples: [
    {
      title: 'Weeks by day',
      description:
        'Any two scales: `rowLabels` names the rows (here the weeks), `columnLabels` the columns (the days). `format` writes a cell’s value in the tooltip with its unit. `lessText` and `moreText` name the ends of the key. In a narrow card the cells shrink.',
      items: [],
      live: { component: HeatmapWeeks, source: heatmapWeeksSource },
    },
    {
      title: 'Loading and empty',
      description:
        '`loading` draws a skeleton grid under the title while the first fetch runs. Press Reload to refresh: the cells stay, dimmed under a spinner, and the chart keeps its height. With no rows the grid gives way to `emptyText` (here set for Vienna), or to the `#empty` slot: a `CResult` with the action that starts the activity.',
      items: [],
      live: { component: HeatmapStates, source: heatmapStatesSource },
    },
  ],
};
