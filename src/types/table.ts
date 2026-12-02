/**
 * A column's key: a field of the row, offered as you type and its value
 * typed in `#cell-<key>`, or any other name for a column of the app's own
 * (the row's actions, two fields in one cell).
 */
export type TableColumnKey<Row> = Extract<keyof Row, string> | (string & {});

/** One column of a `CDataTable`. */
export interface TableColumn<Row = Record<string, unknown>> {
  /**
   * The row field it shows, and the name of its slots: `#cell-<key>` for
   * the cells, `#head-<key>` for the heading. Unique in the table.
   */
  key: TableColumnKey<Row>;

  /**
   * The heading, and the name of a sortable column's sort button, whatever
   * `#head-<key>` draws beside it (a help tip's own name stays out of it).
   */
  label?: string;

  /** A fixed width: pixels or a CSS length. */
  width?: number | string;

  /**
   * The narrowest it gets before the table scrolls sideways instead: on a
   * phone the table keeps every column readable.
   */
  minWidth?: number | string;

  /**
   * Left unless the column is compared by magnitude (a size, a cost): a
   * console table is read as labelled columns, and one right-aligned
   * column in the middle breaks the scan.
   */
  align?: 'left' | 'right' | 'center';

  /**
   * `number`: the code font with even digits, so a column lines up.
   * `id`: the code font, grey, so names and numbers stand out.
   * `actions`: the row's buttons, at the end; the whole cell is a dead
   * zone, so a click that misses a button never opens the row.
   */
  type?: 'text' | 'number' | 'id' | 'actions';

  /** Sortable by a click on its heading; a function compares two rows its own way. */
  sortable?: boolean | ((a: Row, b: Row) => number);

  /**
   * Stays in place while the table scrolls sideways: `start` for the
   * name, `end` for the actions. One column a side.
   */
  sticky?: 'start' | 'end';

  /** Not shown: a column picker turns it off. */
  hidden?: boolean;

  /** The cell's text from the value, when no `#cell-<key>` slot is given. */
  format?: (value: unknown, row: Row) => string;
}

/** Which way a column is sorted: `asc` puts the smallest, or A, first. */
export type SortOrder = 'asc' | 'desc';

/** The column a table is sorted by, and which way. */
export interface TableSort {
  /** The `key` of the sorted column. */
  key: string;
  /** Which way it is sorted. */
  order: SortOrder;
}
