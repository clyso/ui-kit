import type { ChartLabels } from '../../types/chart';

/** The charts' words in English, each replaced by a chart's `labels`. */
export const CHART_LABELS: ChartLabels = {
  loading: 'Loading',
  noReading: 'no reading',
  noData: 'no data',
  gaugeLimit: (percent) => `limit ${percent}`,
  lineRange: (name, first, last) => `${name} from ${first} to ${last}`,
  lineEmpty: (name) => `${name} with no readings`,
  lineChart: 'Line chart',
  stackedBar: 'Stacked bar',
  heatmap: 'Heatmap',
  heatmapRole: 'heatmap',
  heatmapPeak: (row, column, value) => `busiest ${row} at ${column}, ${value}`,
  heatmapQuiet: 'no activity',
  keysHint: 'Use the arrow keys to read the values.',
  lineRole: 'line chart',
  stackedRole: 'stacked bar',
  resetZoom: 'Reset zoom',
  zoomHint: 'Plus and minus zoom in and out, Escape shows the whole period.',
  timeRange: (from, to) => `${from} to ${to}`,
};
