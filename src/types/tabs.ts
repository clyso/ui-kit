/** One tab of `CTabs`. */
export interface TabItem {
  /** Unique among the tabs; `v-model` carries it. */
  key: string;

  /** The tab's name, as shown and read out. */
  label: string;

  /**
   * A number beside the label: how many rows the tab holds. `null` keeps
   * its room with no number, so the label does not move while it loads.
   */
  count?: number | null;

  /**
   * The count is something waiting on the reader: a badge instead of a
   * grey number, shown only above zero. `true` is amber (alerts to look
   * at); `'error'` red (unread, as the notification center's).
   */
  countColor?: 'warning' | 'error';

  /** Shown but not chosen; the arrow keys pass over it. */
  disabled?: boolean;
}
