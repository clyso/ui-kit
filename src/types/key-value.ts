/**
 * One row of a `CKeyValueInput`: a label, a tag, an S3 object's metadata
 * entry. The rows are an array, not an object, so their order holds and a
 * key typed twice stays visible until it is fixed.
 */
export interface KeyValuePair {
  /** The name: `env`, `owner`, `content-language`. */
  key: string;
  /** What it is set to; may be empty. */
  value: string;
}

/** Why a row is not right yet, as `validate()` returns it. */
export interface KeyValueIssue {
  /** The row's place in `v-model`, from 0. */
  index: number;
  /** The input the message is about. */
  field: 'key' | 'value';
  /** The message shown under the row. */
  message: string;
}

/** The words a key–value input shows or reads out, for translation. */
export interface KeyValueLabels {
  /** The heading over the keys, and the start of each key's accessible name. */
  key: string;
  /** The heading over the values, and the start of each value's accessible name. */
  value: string;
  /** The button that adds a row. */
  add: string;
  /** What a screen reader says for the dash an empty read-only field shows. */
  noValue: string;
  /** Accessible name of a row's key input: "Key 2". */
  keyName: (index: number) => string;
  /** Accessible name of a row's value input: "Value 2". */
  valueName: (index: number) => string;
  /** Accessible name of a row's remove button, by its key (or its number). */
  remove: (key: string, index: number) => string;
  /** The message under a row with a value and no key. */
  required: string;
  /** The message under each row whose key another row has too. */
  duplicate: (key: string) => string;
  /** The message under a row whose key does not match `keyPattern`. */
  pattern: (key: string) => string;
  /**
   * In the add button's place at `max`: "10 of 10", or "12 of 10" when the
   * rows came in over it.
   */
  limit: (count: number, max: number) => string;
}
