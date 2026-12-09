import type { RouteTo } from './route';

/** One line of a `CLineChart`: a cluster, a pool. */
export interface LineSeries {
  /** In the legend and the readout. */
  name: string;
  /**
   * One reading per `xLabels` (or `timestamps`) entry, oldest first. `null`
   * is a missing reading: the line breaks there instead of inventing a
   * value.
   */
  data: (number | null)[];
}

/** One row of a `CBarChart`. */
export interface BarItem {
  /** Unique among the rows; the label when left out. */
  key?: string | number;
  /** The row's name: a bucket, a pool, a tenant. */
  label: string;
  /**
   * The bar's length, printed at its end. In a chart with `series`, a list:
   * one value per series, in its order, drawn as bars side by side.
   */
  value: number | number[];
  /** Makes the row a link to a page of the app (a `RouterLink`, no reload). */
  to?: RouteTo;
  /** Makes the row a link elsewhere: a plain `<a href>`. */
  href?: string;
}

/** One part of a `CStackedBar`'s total. */
export interface StackItem {
  /** In the legend and the tooltip: a pool, a size range. */
  label: string;
  /** In the total's unit; the share is worked out from it. */
  value: number;
}

/** A line of a `CGauge`'s tooltip: "Used · 847.2 TiB". */
export interface GaugeDetail {
  /** What the line is: "Used", "Free", "Limit". */
  label: string;
  /** The exact value, already in its unit: "847.2 TiB". */
  value: string;
}

/** Turns a value into the text a chart prints: axis, readout, legend. */
export type ChartFormat = (value: number) => string;

/**
 * The words the charts say, for translation; each chart takes the ones it
 * uses through `labels`. The functions build the screen-reader sentences.
 */
export interface ChartLabels {
  /** Read while the skeleton stands in: "Loading". */
  loading: string;
  /** A point or cell with no value, in a readout: "no reading". */
  noReading: string;
  /** A gauge with no value: "no data". */
  noData: string;
  /** Where a gauge's danger starts, read after its value: "limit 80 %". */
  gaugeLimit: (percent: string) => string;
  /** A line's summary: "Frankfurt from 412 to 581". */
  lineRange: (name: string, first: string, last: string) => string;
  /** A line's summary when it has no reading: "Frankfurt with no readings". */
  lineEmpty: (name: string) => string;
  /** The chart's name in its summary when it has no `title`: "Line chart". */
  lineChart: string;
  /** The same for a stacked bar: "Stacked bar". */
  stackedBar: string;
  /** The same for a heatmap: "Heatmap". */
  heatmap: string;
  /** What a screen reader calls the heatmap's grid: "heatmap". */
  heatmapRole: string;
  /** The heatmap's summary: "busiest Mon at 14, 812". */
  heatmapPeak: (row: string, column: string, value: string) => string;
  /** The heatmap's summary with nothing in it: "no activity". */
  heatmapQuiet: string;
  /** How to read the values with the keyboard, after a chart's summary. */
  keysHint: string;
  /** What a screen reader calls a line chart's plot: "line chart". */
  lineRole: string;
  /** What a screen reader calls a stacked bar: "stacked bar". */
  stackedRole: string;
  /** The button that shows a zoomed line chart's whole period again: "Reset zoom". */
  resetZoom: string;
  /** How to zoom with the keyboard, after `keysHint` on a time axis. */
  zoomHint: string;
  /** A period on a time axis, in its summary and when zoomed: "Dec 3, 14:00 to Dec 3, 16:00". */
  timeRange: (from: string, to: string) => string;
}
