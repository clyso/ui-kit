import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** An item of a dropdown: a command the user can choose. */
export interface DropdownItem<K extends Key = Key> {
  /** Can be left out: every entry without a `type` is an item. */
  type?: 'item';
  /** A key that is unique within the dropdown. `select` and `v-model` pass it. */
  key: K;
  /**
   * The item's text, shown and read by a screen reader. Typing its first
   * letters moves the focus to the item.
   */
  label: string;
  /** An icon shown before the label. */
  icon?: IconName;
  /**
   * A second line in a lighter colour under the label. Use it to explain what
   * the choice means.
   */
  description?: string;
  /**
   * A keyboard shortcut shown at the end of the row, in the format `CKbd`
   * takes: `mod+r` is shown as ⌘R on a Mac and Ctrl R elsewhere. It is only
   * shown; the app must handle the key itself.
   */
  shortcut?: string;
  /** The item is shown but cannot be chosen. The arrow keys skip it. */
  disabled?: boolean;
  /**
   * Marks a destructive command, such as Delete, and shows it in red. By
   * convention it goes last.
   */
  danger?: boolean;
  /** A page of the app. The item becomes a `RouterLink` to this page. */
  to?: RouteTo;
  /**
   * Makes the item a toggle for a setting, such as "Show full document". The
   * item works as a checkbox and shows a tick while the value is `true`.
   * Choosing it does not close the menu. The app changes the value itself
   * in the `select` handler.
   */
  checked?: boolean;
}

/** A group of items under a heading. */
export interface DropdownGroup<K extends Key = Key> {
  /** Marks a group. */
  type: 'group';
  /** Unique within the dropdown. */
  key: Key;
  /** The heading. A screen reader also uses it as the group's name. */
  label: string;
  /** The group's items. */
  children: DropdownItem<K>[];
}

/** A horizontal line that separates items. */
export interface DropdownDivider {
  /** Marks a divider. */
  type: 'divider';
  /** A key unique within the dropdown. Set it if the dividers can be reordered. */
  key?: Key;
}

/** One entry of a dropdown's `options`: an item, a group or a divider. */
export type DropdownOption<K extends Key = Key> =
  DropdownItem<K> | DropdownGroup<K> | DropdownDivider;

export const DROPDOWN_PLACEMENTS = [
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
] as const;

export type DropdownPlacement = (typeof DROPDOWN_PLACEMENTS)[number];
