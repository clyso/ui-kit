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
    'A heatmap is a grid of coloured cells that shows activity across two time scales, such as day × hour or week × day. The stronger the colour, the more activity, so the reader sees busy and quiet periods at a glance. It is not meant for reading exact values: to compare exact values, use `CBarChart`. Pass the values in `data`, one array per row, and name the rows and columns with `rowLabels` and `columnLabels` (by default, the days of the week and the hours of the day). To see the value of a cell, hover it, or focus the map and use the arrow keys.',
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
        'The two scales can be anything: here `rowLabels` names the rows (the weeks), and `columnLabels` names the columns (the days). `format` turns the value of a cell into the text of its tooltip, with its unit. `lessText` and `moreText` name the two ends of the colour key. In a narrow card the cells get smaller.',
      items: [],
      live: { component: HeatmapWeeks, source: heatmapWeeksSource },
    },
    {
      title: 'Loading and empty',
      description:
        'While the first data loads, `loading` shows a grey placeholder grid (a skeleton) under the title. Press Reload to see a refresh: the cells stay on screen, dimmed under a spinner, and the chart keeps its height. When there are no rows, the chart shows `emptyText` (here a custom text for Vienna), or the content of the `#empty` slot: here a `CResult` with a button that sets up the activity.',
      items: [],
      live: { component: HeatmapStates, source: heatmapStatesSource },
    },
  ],
};
