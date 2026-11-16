import { CLineChart } from '../../src';
import { HOURS, THROUGHPUT } from './chart-data';
import LineSizes from './live/LineSizes.vue';
import lineSizesSource from './live/LineSizes.vue?raw';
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
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'In a card and on a page',
      description:
        'Drawn at the size it is shown, so it never scales: the axis text stays 10px, the x labels thin out to fit (every 12 hours at 360px, every few at full width), and the plot is 200px high, 240px from 600px wide. The header holds the label with the unit and, for two series or more, the legend; the headline number goes in a `CStatCard` above.',
      items: [],
      live: { component: LineSizes, source: lineSizesSource },
    },
    {
      title: 'Loading, gaps and no data',
      description:
        '`loading` shows a skeleton at the chart’s height with the header in place; new data swaps in without replaying the build. A `null` reading breaks the line instead of drawing a fake zero. With no readings at all, `emptyText` stands in the chart’s place.',
      items: [],
      live: { component: LineStates, source: lineStatesSource },
    },
  ],
};
