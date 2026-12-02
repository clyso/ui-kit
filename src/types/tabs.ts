import type { Key } from './key';
/** One tab of `CTabs`. */
export interface TabItem<K extends Key = Key> {
  /** Unique among the tabs; `v-model` carries it. */
  key: K;

  /** The tab's name, as shown and read out. */
  label: string;

  /**
   * A number beside the label: how many rows the tab holds. `null` keeps
   * its room with no number, so the label does not move while it loads.
   */
  count?: number | null;

  /**
   * The count is something waiting on the reader: a badge in this colour
   * instead of a grey number, shown only above zero. `warning` for alerts
   * to look at, `error` for unread (as the notification center's).
   */
  countColor?: 'warning' | 'error';

  /** Shown but not chosen; the arrow keys pass over it. */
  disabled?: boolean;
}
