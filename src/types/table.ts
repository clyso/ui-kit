/**
 * A column's key: a field of the row, offered as you type and its value
 * typed in `#cell-<key>`, or any other name for a column of the app's own
 * (the row's actions, two fields in one cell).
 */
export type TableColumnKey<Row> = Extract<keyof Row, string> | (string & {});

/**
 * One column of a `CDataTable`. Left out, `Row` is any object, a row an
 * interface describes too.
 */
export interface TableColumn<Row = object> {
  /**
   * The row field it shows, and the name of its slots: `#cell-<key>` for
   * the cells, `#head-<key>` for what the heading shows beside its label.
   * Unique in the table.
   */
  key: TableColumnKey<Row>;

  /**
   * The heading, and the name of a sortable column's sort button. It stays
   * when `#head-<key>` draws something beside it (a help tip, whose own name
   * stays out of the button's).
   */
  label?: string;

  /** A fixed width, the cell's padding included: pixels or a CSS length. */
  width?: number | string;

  /**
   * The narrowest it gets, the cell's padding included, before the table
   * scrolls sideways instead: on a phone the table keeps every column
   * readable. Narrower than its text, a text cell wraps at a space or a
   * hyphen; a `number` or `id` cell never wraps. Also the narrowest a
   * `resizable` column is dragged; left out, 48 px.
   */
  minWidth?: number | string;

  /**
   * The widest a `resizable` column is dragged, the cell's padding
   * included. Left out, as wide as the table's frame.
   */
  maxWidth?: number | string;

  /**
   * A handle on the right edge of its heading sets its width: dragged, or
   * focused with Tab and moved with the arrow keys, Home and End taking it
   * to its `minWidth` and `maxWidth`. The width the user gives it takes the
   * place of `width`, and is kept in the table's `v-model:column-widths`.
   */
  resizable?: boolean;

  /**
   * Left unless the column is compared by magnitude (a size, a cost): a
   * console table is read as labelled columns, and one right-aligned
   * column in the middle breaks the scan.
   */
  align?: 'left' | 'right' | 'center';

  /**
   * `number`: the code font with even digits, so a column lines up.
   * `id`: the code font, grey, so names and numbers stand out.
   * Neither wraps: the table scrolls sideways before an id breaks.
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

  /**
   * The cell's text from the value, when no `#cell-<key>` slot is given. It
   * gets every value, an empty one too. A cell with no text (a value of
   * `null`, `undefined` or `''` without `format`, or `''` from it) shows a
   * muted dash, "No value" to a screen reader, as `CDescriptionItem` does;
   * `0` and `false` are values.
   */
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
