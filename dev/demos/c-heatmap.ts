import { CHeatmap } from '../../src';
import { REPLICATION } from './chart-data';
import type { ComponentDemo } from '../types';

export const cHeatmapDemo: ComponentDemo = {
  name: 'CHeatmap',
  summary:
    'Activity across two time scales — day × hour, week × day — to see busy and quiet periods, not exact values. Four steps from quiet to the busiest third; hover a cell, or focus the map and use the arrow keys, for its value. For exact comparisons, `CBarChart`.',
  component: CHeatmap,
  playgroundProps: {
    title: 'Replication volume · last 7 days · GiB',
    data: REPLICATION,
  },
  playgroundNames: { data: 'replication' },
  playgroundStyle: 'width: 100%; max-width: 640px',
  examples: [],
};
