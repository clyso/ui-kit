import type { IconName } from '../icons/registry';

/** One option of a `CSegmented`. */
export interface SegmentedOption<T extends string | number = string | number> {
  /**
   * What `v-model` receives when this option is chosen. Each option needs its
   * own value.
   */
  value: T;
  /**
   * The text of the option. When only the icon is shown, screen readers
   * still read this text.
   */
  label: string;
  /** An icon shown before the label. */
  icon?: IconName;
  /**
   * Shows only the icon. The label becomes the tooltip and the name that
   * screen readers announce.
   */
  iconOnly?: boolean;
  /** The option is shown, but the user cannot choose it. */
  disabled?: boolean;
}
