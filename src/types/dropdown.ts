import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** A command in a dropdown. */
export interface DropdownItem {
  /** Left out: every entry without a `type` is an item. */
  type?: 'item';
  /** Unique within the dropdown; `select` and `v-model:value` carry it. */
  key: string;
  /** The command's name, as shown and read out. Typing its first letters jumps to it. */
  label: string;
  /** Before the label. */
  icon?: IconName;
  /** A second, muted line under the label: what the choice means. */
  description?: string;
  /**
   * A keyboard shortcut at the end of the row, as `CKbd` takes it:
   * `mod+r` is ⌘R on a Mac and Ctrl R elsewhere. Shown only: the app binds
   * it.
   */
  shortcut?: string;
  /** Shown but not chosen; the arrow keys pass over it. */
  disabled?: boolean;
  /** A destructive command, in red, put last by convention. */
  danger?: boolean;
  /** A page of the app: the item is a `RouterLink` to it. */
  to?: RouteTo;
  /**
   * A setting the item turns on and off, such as "Show full document": the
   * item is a checkbox, shows a tick while `true`, and the dropdown stays
   * open when it is chosen. The app flips it on `select`.
   */
  checked?: boolean;
}

/** Items under a heading. */
export interface DropdownGroup {
  /** Marks a group. */
  type: 'group';
  /** Unique within the dropdown. */
  key: string;
  /** The heading, also the group's accessible name. */
  label: string;
  /** The group's items. */
  children: DropdownItem[];
}

/** A line between groups of items. */
export interface DropdownDivider {
  /** Marks a divider. */
  type: 'divider';
  /** Unique within the dropdown, if dividers are reordered. */
  key?: string;
}

/** One entry of a dropdown's `options`. */
export type DropdownOption = DropdownItem | DropdownGroup | DropdownDivider;

export const DROPDOWN_PLACEMENTS = ['bottom-start', 'bottom-end'] as const;

export type DropdownPlacement = (typeof DROPDOWN_PLACEMENTS)[number];
