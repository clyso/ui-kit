/**
 * The charts components' words, a section each; `chart` for the words
 * several charts say the same way.
 */
export const charts = {
  chart: {
    /** In a chart's readout and its spoken reading: a point or cell with no value. */
    noReading: 'no reading',
    /** Read after a chart's summary: how to read its values with the keyboard. */
    keysHint: 'Use the arrow keys to read the values.',
  },
  lineChart: {
    /** The chart's name, read in its summary when it has no title. */
    name: 'Line chart',
    /** What a screen reader calls the plot (its role, lower case). */
    role: 'line chart',
    /**
     * A line's part of the summary: the series' name, its first and its
     * last reading ("Frankfurt from 412 to 581").
     */
    range: (name: string, first: string, last: string) =>
      `${name} from ${first} to ${last}`,
    /** A line's part of the summary when it has no reading ("Frankfurt with no readings"). */
    noReadings: (name: string) => `${name} with no readings`,
    /**
     * A period on a time axis, in the summary and read out when zoomed: two
     * dates with times ("Dec 3, 14:00 to Dec 3, 16:00").
     */
    timeRange: (from: string, to: string) => `${from} to ${to}`,
    /** Read after the keyboard hint on a time axis: how to zoom with the keyboard. */
    zoomHint: 'Plus and minus zoom in and out, Escape shows the whole period.',
    /** The button in the header of a zoomed chart: shows the whole period again. */
    resetZoom: 'Reset zoom',
    /** The title of the empty state when no series has a reading in the period shown. */
    empty: 'No data for this range',
  },
  barChart: {
    /** The title of the empty state when there are no rows to compare. */
    empty: 'Nothing to compare yet',
  },
  stackedBar: {
    /** The chart's name, read in its summary when it has no title. */
    name: 'Stacked bar',
    /** What a screen reader calls the bar (its role, lower case). */
    role: 'stacked bar',
    /** The name of the part the smallest parts are folded into. */
    other: 'Other',
    /** The title of the empty state when the total is nothing. */
    empty: 'Nothing to break down yet',
  },
  gauge: {
    /** Read after the gauge's label when it has no value ("Storage: no data"). */
    noData: 'no data',
    /** Read after the gauge's value: where its danger zone starts ("limit 80%"). */
    limit: (percent: string) => `limit ${percent}`,
  },
  heatmap: {
    /** The chart's name, read in its summary when it has no title. */
    name: 'Heatmap',
    /** What a screen reader calls the grid (its role, lower case). */
    role: 'heatmap',
    /**
     * The summary: the busiest cell's row, column and value ("busiest Mon
     * at 14, 812").
     */
    peak: (row: string, column: string, value: string) =>
      `busiest ${row} at ${column}, ${value}`,
    /** The summary when every cell is quiet. */
    quiet: 'no activity',
    /** The title of the empty state when there are no rows. */
    empty: 'No activity recorded',
    /** Under the grid, at the quiet end of the colour key. */
    less: 'Less',
    /** Under the grid, at the busy end of the colour key. */
    more: 'More',
  },
};
