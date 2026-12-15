/**
 * One row of a `CKeyValueInput`, such as a label, a tag or an S3 metadata
 * entry of an object. The rows are an array, not an object, so their order
 * is kept, and a key typed twice stays visible until it is fixed.
 */
export interface KeyValuePair {
  /** The name, such as `env`, `owner` or `content-language`. */
  key: string;
  /** The value of the key. It may be empty. */
  value: string;
}

/** A problem in one row, as `validate()` returns it. */
export interface KeyValueIssue {
  /** The row's place in `v-model`, counted from 0. */
  index: number;
  /** Which input of the row the message is about. */
  field: 'key' | 'value';
  /** The message shown under the row. */
  message: string;
}

/**
 * The words that a key–value input shows or reads out, set through its
 * `labels`. Each one replaces the text from the current language.
 */
export interface KeyValueLabels {
  /**
   * The heading above the keys, and the start of the name that screen
   * readers announce for each key.
   */
  key: string;
  /**
   * The heading above the values, and the start of the name that screen
   * readers announce for each value.
   */
  value: string;
  /** The text of the button that adds a row. */
  add: string;
  /**
   * What screen readers say for the dash that an empty read-only input
   * shows.
   */
  noValue: string;
  /** The name that screen readers announce for a row's key input: "Key 2". */
  keyName: (index: number) => string;
  /**
   * The name that screen readers announce for a row's value input: "Value 2".
   */
  valueName: (index: number) => string;
  /**
   * The name that screen readers announce for a row's remove button, built
   * from the row's key (or its number).
   */
  remove: (key: string, index: number) => string;
  /** The message under a row that has a value but no key. */
  required: string;
  /** The message under each row whose key another row also has. */
  duplicate: (key: string) => string;
  /** The message under a row whose key does not match `keyPattern`. */
  pattern: (key: string) => string;
  /**
   * The note that replaces the add button at `max`: "10 of 10", or "12 of
   * 10" when `v-model` already held more rows than `max`.
   */
  limit: (count: number, max: number) => string;
}
