import type { RouteTo } from './route';

/** One line of a `CLineChart`, such as a cluster or a pool. */
export interface LineSeries {
  /** The line's name, shown in the legend and the readout. */
  name: string;
  /**
   * The readings, one for each entry of `xLabels` (or `timestamps`), oldest
   * first. `null` marks a missing reading: the line has a gap there instead
   * of an invented value.
   */
  data: (number | null)[];
}

/** One row of a `CBarChart`. */
export interface BarItem {
  /** A unique ID for the row. When left out, the `label` is used. */
  key?: string | number;
  /** The row's name, shown before its bar: a bucket, a pool, a tenant. */
  label: string;
  /**
   * The row's value: it sets the length of the bar and is printed at its
   * end. In a chart with `series`, an array with one number per series, in
   * the same order, drawn as bars side by side.
   */
  value: number | number[];
  /**
   * Makes the row a link to a page of the app (a `RouterLink`, so the page
   * does not reload).
   */
  to?: RouteTo;
  /** Makes the row a plain link (`<a href>`), for example to another site. */
  href?: string;
}

/** One part of the total in a `CStackedBar`. */
export interface StackItem {
  /** The part's name, shown in the legend and the tooltip: a pool, a size range. */
  label: string;
  /** The part's size, in the unit of the total. The chart works out its share from it. */
  value: number;
}

/** One line in the tooltip of a `CGauge`, such as "Used · 847.2 TiB". */
export interface GaugeDetail {
  /** What the line shows: "Used", "Free", "Limit". */
  label: string;
  /** The exact value as text, with its unit: "847.2 TiB". */
  value: string;
}

/**
 * A function that turns a value into the text a chart shows: on the axis, in
 * the readout, in the legend.
 */
export type ChartFormat = (value: number) => string;

/**
 * The words the charts show or read out. Pass the ones you want to change in
 * a chart's `labels`; the others come from the current locale. The functions
 * build the sentences a screen reader hears.
 */
export interface ChartLabels {
  /** Read out while the loading placeholder is shown: "Loading". */
  loading: string;
  /** Said in a readout for a point or cell without a value: "no reading". */
  noReading: string;
  /** Shown for a gauge without a value: "no data". */
  noData: string;
  /** Where a gauge's danger zone starts, read out after its value: "limit 80 %". */
  gaugeLimit: (percent: string) => string;
  /** Describes one line in the chart's summary: "Frankfurt from 412 to 581". */
  lineRange: (name: string, first: string, last: string) => string;
  /** Describes a line that has no readings: "Frankfurt with no readings". */
  lineEmpty: (name: string) => string;
  /** The chart's name in its summary when it has no `title`: "Line chart". */
  lineChart: string;
  /** The same for a stacked bar: "Stacked bar". */
  stackedBar: string;
  /** The same for a heatmap: "Heatmap". */
  heatmap: string;
  /** What a screen reader calls the heatmap's grid: "heatmap". */
  heatmapRole: string;
  /** The heatmap's summary, naming its busiest cell: "busiest Mon at 14, 812". */
  heatmapPeak: (row: string, column: string, value: string) => string;
  /** The heatmap's summary when all its cells are empty: "no activity". */
  heatmapQuiet: string;
  /** Tells how to read the values with the keyboard; read out after a chart's summary. */
  keysHint: string;
  /** What a screen reader calls a line chart's plot: "line chart". */
  lineRole: string;
  /** What a screen reader calls a stacked bar: "stacked bar". */
  stackedRole: string;
  /** The button that shows the whole period again after a line chart is zoomed: "Reset zoom". */
  resetZoom: string;
  /** Tells how to zoom with the keyboard; read out after `keysHint` on a time axis. */
  zoomHint: string;
  /** A period on a time axis, read out in the summary and when zoomed: "Dec 3, 14:00 to Dec 3, 16:00". */
  timeRange: (from: string, to: string) => string;
}
