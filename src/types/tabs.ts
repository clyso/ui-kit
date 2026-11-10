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
   * The count is something waiting on the reader (alerts to look at):
   * an amber badge instead of a grey number. Shown only above zero.
   */
  alert?: boolean;

  /** Shown but not chosen; the arrow keys pass over it. */
  disabled?: boolean;
}
