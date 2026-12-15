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
import LineFill from './live/LineFill.vue';
import lineFillSource from './live/LineFill.vue?raw';
import LineUnits from './live/LineUnits.vue';
import lineUnitsSource from './live/LineUnits.vue?raw';
import LineStates from './live/LineStates.vue';
import lineStatesSource from './live/LineStates.vue?raw';
import type { ComponentDemo } from '../types';

export const cLineChartDemo: ComponentDemo = {
  name: 'CLineChart',
  summary:
    'A line chart shows how values change over time, as one to five lines on one shared axis: throughput, latency, used capacity. The reader sees the trend, can read the exact values at any moment ("what was it at 14:00?") and can compare the lines. For a small trend next to a number, without axes, use `CSparkline`. Pass the lines in `series`, each with a `name` and its readings in `data`. Pass the labels of the x axis in `xLabels`, or the time of each reading in `timestamps` for a real time axis that can be zoomed. To read every line at one point, hover the chart, or focus it and press [[left]] [[right]].',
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
      title: 'Narrow and wide',
      description:
        'The chart fills the width it is given. In a narrow card it shows fewer x labels, so that they fit. `title` names the chart and its unit. With two or more series, the header adds a legend: click an entry to hide or show its line (`v-model:hidden` holds the names of the hidden lines). To show a headline number with the chart, put a `CStatCard` above it.',
      items: [],
      live: { component: LineSizes, source: lineSizesSource },
    },
    {
      title: 'A time axis with zoom',
      description:
        'Pass `timestamps` instead of `xLabels`: the time of each reading, in milliseconds. Each reading is placed at its time, and the axis picks its own ticks, from seconds to days, in the chart’s language and the browser’s time zone. Drag across the plot to zoom into a period, and press Reset zoom to see the whole range again. With the keyboard, + and − zoom in and out around the selected point; [[esc]] first clears the selected point, then resets the zoom. `v-model:zoom` gives the app the period on screen; this example prints it under the chart. Each line here holds a week of readings taken every 10 seconds, 60 480 in all. The chart draws only a few of them per pixel, but the readout and the arrow keys still give every real reading.',
      items: [],
      live: { component: LineTime, source: lineTimeSource },
    },
    {
      title: 'Up to five series',
      description:
        'A chart shows at most five lines. Each line gets its colour in a fixed order; in the high-contrast theme each line also gets its own dash pattern. Click the legend to hide or show lines. If you have more series, combine the smallest into one "Other" series or split them across several charts: series after the fifth are not drawn.',
      items: [],
      live: { component: LinePools, source: linePoolsSource },
    },
    {
      title: 'One cursor for several charts',
      description:
        'Charts with the same `group` share one cursor. Point at 15:00 on one chart, and the others show their readings at 15:00 too. Charts with `timestamps` meet at the nearest reading in time; charts with `xLabels` meet at the same label.',
      items: [],
      live: { component: LineSync, source: lineSyncSource },
    },
    {
      title: 'Loading, gaps and no data',
      description:
        'While the first readings load, `loading` shows a grey placeholder (a skeleton) in the chart’s place. Press Next reading to load one more: the lines stay on screen, dimmed under a spinner, and the chart keeps its height. A `null` reading leaves a gap in the line instead of drawing a zero. When there are no readings at all, the chart shows `emptyText` instead.',
      items: [],
      live: { component: LineStates, source: lineStatesSource },
    },
    {
      title: 'Units, height and a threshold',
      description:
        '`format` turns values into text with their unit, on the axis and in the readout (`${value} ms`). `height` sets the height of the plot in pixels, for a chart in a short card. `threshold` draws a dashed line across the plot to mark a limit, in the same unit as the series, and `thresholdText` names it. Here it marks the latency target (SLO) of 50 ms.',
      items: [],
      live: { component: LineUnits, source: lineUnitsSource },
    },
    {
      title: 'Filling its container',
      description:
        'With `fill`, the plot takes the height its container leaves under the title and the legend, however many lines the legend wraps to. Use it for a chart in a `CDashboard` block, where it grows and shrinks with the block, or in any box whose height is set from outside. Drag the bottom right corner of the box here to change its height.',
      items: [],
      live: { component: LineFill, source: lineFillSource },
    },
  ],
};
