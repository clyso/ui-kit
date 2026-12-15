/**
 * A column's key. For a field of the row, editors suggest it as you type,
 * and `#cell-<key>` gets the field's value with its type. Any other name
 * works too, for a column that is not a field (the row's actions, or two
 * fields in one cell).
 */
export type TableColumnKey<Row> = Extract<keyof Row, string> | (string & {});

/**
 * One column of a `CDataTable`. When `Row` is left out, a row can be any
 * object, including one described by an interface.
 */
export interface TableColumn<Row = object> {
  /**
   * The field of the row the column shows. It also names the column's
   * slots: `#cell-<key>` for its cells and `#head-<key>` for content next to
   * its heading's label. It must be unique in the table.
   */
  key: TableColumnKey<Row>;

  /**
   * The heading. In a sortable column it is also the name of the sort
   * button. It stays when `#head-<key>` adds something next to it (such as
   * a help tip, whose own name is not part of the button's name).
   */
  label?: string;

  /** A fixed width, the cell's padding included: pixels or a CSS length. */
  width?: number | string;

  /**
   * The narrowest the column can get, the cell's padding included. When
   * the columns do not fit, the table scrolls sideways instead of making
   * them narrower, so every column stays readable on a phone. A text cell
   * narrower than its text wraps at a space or a hyphen; a `number` or `id`
   * cell never wraps. It is also the narrowest a `resizable` column can be
   * dragged to; when left out, that is 48 px.
   */
  minWidth?: number | string;

  /**
   * The widest a `resizable` column can be dragged to, the cell's padding
   * included. When left out, the column can be as wide as the table's
   * frame.
   */
  maxWidth?: number | string;

  /**
   * Adds a handle on the right edge of the heading that sets the column's
   * width. The user drags it, or focuses it with Tab and moves it with the
   * arrow keys; Home and End take it to `minWidth` and `maxWidth`. The
   * width the user sets replaces `width` and is kept in the table's
   * `v-model:column-widths`.
   */
  resizable?: boolean;

  /**
   * How the column's content is aligned. Keep it `left` unless the values
   * are compared by size (a size, a cost): people read a table column by
   * column, and one right-aligned column in the middle breaks that.
   */
  align?: 'left' | 'right' | 'center';

  /**
   * What kind of values the column holds.
   * `number`: the code font with digits of even width, so the values line
   * up. `id`: the code font in grey, so that names and numbers stand out.
   * Neither wraps: the table scrolls sideways before an id breaks.
   * `actions`: the row's buttons, at the end of the row. A click anywhere
   * in that cell that misses a button does nothing, so it never opens the
   * row.
   */
  type?: 'text' | 'number' | 'id' | 'actions';

  /**
   * Makes the column sortable by a click on its heading. A function sorts
   * by your own order: it compares two rows, like the function given to
   * `Array.prototype.sort`.
   */
  sortable?: boolean | ((a: Row, b: Row) => number);

  /**
   * Keeps the column in place while the table scrolls sideways: `start` for
   * the name column, `end` for the actions. One column on each side at
   * most.
   */
  sticky?: 'start' | 'end';

  /** Hides the column. A column picker sets it. */
  hidden?: boolean;

  /**
   * Turns the value into the cell's text, when there is no `#cell-<key>`
   * slot. It gets every value, empty ones too. A cell with no text (a
   * value of `null`, `undefined` or `''` without `format`, or `''` returned
   * by it) shows a grey dash, read as "No value" by screen readers, as in
   * `CDescriptionItem`. `0` and `false` count as values.
   */
  format?: (value: unknown, row: Row) => string;
}

/** The order of a sorted column: `asc` puts the smallest value (or A) first, `desc` the largest. */
export type SortOrder = 'asc' | 'desc';

/** The column a table is sorted by, and the order. */
export interface TableSort {
  /** The `key` of the sorted column. */
  key: string;
  /** The order of the sort. */
  order: SortOrder;
}
