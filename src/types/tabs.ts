import type { Key } from './key';
/** One tab of `CTabs`. */
export interface TabItem<K extends Key = Key> {
  /** Identifies the tab. It must be unique among the tabs. `v-model` holds the key of the open tab. */
  key: K;

  /** The tab's name, shown on the tab and read by screen readers. */
  label: string;

  /**
   * A number beside the label, such as how many rows the tab holds. `null`
   * shows a placeholder while the number is loading, so the label does not
   * move when it arrives.
   */
  count?: number | null;

  /**
   * Shows the count as a badge in this colour instead of a grey number,
   * meaning something in the tab waits for the user. The badge appears only
   * when the count is above zero. Use `warning` for alerts to look at, and
   * `error` for unread items (as in the notification center).
   */
  countColor?: 'warning' | 'error';

  /** The tab is shown but cannot be opened; the arrow keys skip it. */
  disabled?: boolean;
}
