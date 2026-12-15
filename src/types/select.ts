import type { IconName } from '../icons/registry';

/**
 * The type of an option's `value`: what the option puts into the `v-model`
 * of a `CSelect`, such as an id, a name or a number.
 */
export type SelectValue = string | number;

/** One option that the user can pick. */
export interface SelectOption {
  /** Can be left out: every entry without a `type` is an option. */
  type?: 'option';
  /**
   * What `v-model` receives when this option is picked. Each option needs its
   * own value.
   */
  value: SelectValue;
  /**
   * The text of the option, shown in the list and in the field. The filter
   * and typing search it.
   */
  label: string;
  /**
   * Muted text at the end of the row, such as where `eu-central-1` is or
   * why an option is off. The filter searches it too.
   */
  description?: string;
  /**
   * The option is shown, but the user cannot pick it; the arrow keys skip it.
   */
  disabled?: boolean;
  /**
   * An icon before the label, in a select, a menu and a command palette: the
   * page a row opens, as the app's menu draws it.
   */
  icon?: IconName;
  /**
   * A keyboard shortcut at the row's end in a command palette, as `CKbd`
   * takes it (`mod+r`, `g d`). Shown only: the app binds it.
   */
  shortcut?: string;
}

/** A group of options under a heading. */
export interface SelectGroup {
  /** Marks the entry as a group. */
  type: 'group';
  /** A key that no other group in the same list has. */
  key: string;
  /**
   * The heading, which is also the name that screen readers announce for the
   * group.
   */
  label: string;
  /** The group's options. */
  children: SelectOption[];
}

/** One entry of a select's `options`: an option or a group. */
export type SelectEntry = SelectOption | SelectGroup;
