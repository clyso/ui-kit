import { CLineChart } from '../../src';
import { HOUR_TIMES, THROUGHPUT } from './chart-data';
import LinePools from './live/LinePools.vue';
import linePoolsSource from './live/LinePools.vue?raw';
import LineSizes from './live/LineSizes.vue';
import lineSizesSource from './live/LineSizes.vue?raw';
import LineSync from './live/LineSync.vue';
import lineSyncSource from './live/LineSync.vue?raw';
import LineTime from './live/LineTime.vue';
import lineTimeSource from './live/LineTime.vue?raw';
import LineUnits from './live/LineUnits.vue';
import lineUnitsSource from './live/LineUnits.vue?raw';
import LineStates from './live/LineStates.vue';
import lineStatesSource from './live/LineStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cLineChartDemo: ComponentDemo = {
  name: 'CLineChart',
  summary:
    'Values over time for one to five series on one axis: throughput, latency, capacity used. It answers "what was it at 14:00, and how do they compare?". Give it `series` and `xLabels`, or `timestamps` for a time axis that zooms. Hover, or focus it and press [[left]] [[right]], to read every series at a point. For a trend next to a number, `CSparkline`.',
  component: CLineChart,
  playgroundProps: {
    title: 'Throughput · 24 h · MiB/s',
    series: THROUGHPUT,
    timestamps: HOUR_TIMES,
  },
  playgroundNames: { series: 'throughput', timestamps: 'times' },
  playgroundModels: ['hidden', 'zoom'],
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
      title: 'A time axis, zoomed by a drag',
      description:
        '`timestamps` gives each reading its time in ms, in place of `xLabels`: the readings stand where their time falls, and the axis picks its ticks, seconds to days, in the browser’s language and time zone. Drag across the plot to zoom into a period; Reset zoom shows the whole again, as does [[esc]] once the crosshair is gone. With the keyboard, + and − zoom in and out around the crosshair. `v-model:zoom` tells the app the period, written here under the chart. A week of readings every 10 seconds, 60 480 a line, is drawn thinned to a few a pixel; the readout and the arrow keys still give every real reading.',
      items: [],
      live: { component: LineTime, source: lineTimeSource },
    },
    {
      title: 'Up to five series',
      description:
        'Five series at most, each in its colour in a fixed order, told apart in high contrast by their dashes; the legend hides and shows them. With more, fold the smallest into one "Other" series or split them across charts: past the fifth, series are not drawn.',
      items: [],
      live: { component: LinePools, source: linePoolsSource },
    },
    {
      title: 'One cursor across a dashboard',
      description:
        'Charts given the same `group` share one cursor: point at 15:00 on one, and the others show 15:00 with their readings too. Charts on a time axis meet at the nearest reading, charts on `xLabels` at the same label.',
      items: [],
      live: { component: LineSync, source: lineSyncSource },
    },
    {
      title: 'Loading, gaps and no data',
      description:
        '`loading` shows a skeleton while the first readings load. Press Next reading to fetch one more: the lines stay, dimmed under a spinner, and the chart keeps its height. A `null` reading breaks the line instead of drawing a zero. With no readings at all, `emptyText` stands in the chart’s place.',
      items: [],
      live: { component: LineStates, source: lineStatesSource },
    },
    {
      title: 'Units, height and a threshold',
      description:
        '`format` writes the values with their unit, on the axis and in the readout (`${value} ms`). `height` sets the plot’s height in px, for a chart in a short card. `threshold` draws a limit across the plot, in the series’ unit, and `thresholdText` names it: here the 50 ms SLO.',
      items: [],
      live: { component: LineUnits, source: lineUnitsSource },
    },
  ],
};
