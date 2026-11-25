import { CLineChart } from '../../src';
import { HOURS, THROUGHPUT } from './chart-data';
import LineSizes from './live/LineSizes.vue';
import lineSizesSource from './live/LineSizes.vue?raw';
import LineUnits from './live/LineUnits.vue';
import lineUnitsSource from './live/LineUnits.vue?raw';
import LineStates from './live/LineStates.vue';
import lineStatesSource from './live/LineStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cLineChartDemo: ComponentDemo = {
  name: 'CLineChart',
  summary:
    'Values over time for one to three series on one axis: throughput, latency, capacity used. It answers "what was it at 14:00, and how do they compare?". Hover, or focus it and press [[left]] [[right]], to read every series at a point. For a trend next to a number, `CSparkline`.',
  component: CLineChart,
  playgroundProps: {
    title: 'Throughput · 24 h · MiB/s',
    series: THROUGHPUT,
    xLabels: HOURS,
  },
  playgroundNames: { series: 'throughput', xLabels: 'hours' },
  playgroundModels: ['hidden'],
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'In a card and on a page',
      description:
        'The chart fills the width it is given: in a narrow card the x labels thin out to fit. `title` names the chart with its unit; with two series or more the header adds a legend, and a click on an entry hides or shows its series (`v-model:hidden`). Put the headline number in a `CStatCard` above.',
      items: [],
      live: { component: LineSizes, source: lineSizesSource },
    },
    {
      title: 'Loading, gaps and no data',
      description:
        '`loading` shows a skeleton while the data loads; press Next reading to try it. A `null` reading breaks the line instead of drawing a zero. With no readings at all, `emptyText` stands in the chart’s place.',
      items: [],
      live: { component: LineStates, source: lineStatesSource },
    },
    {
      title: 'Units, height and a threshold',
      description:
        '`format` writes the values with their unit, on the axis and in the readout (`${value} ms`). `height` sets the plot’s height in px, for a chart in a short card. `threshold` draws a limit across the plot, in the series’ unit, and `thresholdLabel` names it: here the 50 ms SLO.',
      items: [],
      live: { component: LineUnits, source: lineUnitsSource },
    },
  ],
};
