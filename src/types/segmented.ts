import type { IconName } from '../icons/registry';

/** One choice of a segmented control. */
export interface SegmentedOption<T extends string | number = string | number> {
  /** What `v-model` carries; unique within the control. */
  value: T;
  /** The choice's name, shown, and read out when only the icon is. */
  label: string;
  /** Before the label. */
  icon?: IconName;
  /** Only the icon is shown; the label is its tooltip and accessible name. */
  iconOnly?: boolean;
  /** Shown but not chosen. */
  disabled?: boolean;
}
