import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One row of the side menu. */
export interface SidebarItem {
  /** A key that no other row in the menu has. */
  key: Key;
  /** The row's text. Screen readers read it out too. */
  label: string;
  /**
   * The icon before the label. It is all that shows when the menu is
   * narrowed to icons.
   */
  icon?: IconName;
  /** A route inside the app. The row becomes a vue-router `RouterLink`. */
  to?: RouteTo;
  /** An address outside the app. The row becomes a plain `<a>` link. */
  href?: string;
  /** Opens the `href` in a new browser tab. */
  external?: boolean;
  /**
   * Marks the row as the current page. Leave it out for a row with `to`:
   * the router then decides, as `match` says.
   */
  active?: boolean;
  /**
   * How a row with `to` decides that it is the current page. `prefix` (the
   * default) also marks it on every page under its address (`/clusters` on
   * `/clusters/7`). `exact` marks it only on its own address. Give the row
   * of the root page (`/`) `exact`, or it is marked on every page.
   */
  match?: 'prefix' | 'exact';
  /**
   * Leaves the row out of the menu, for example a page that the user's role
   * may not see.
   */
  hidden?: boolean;
  /**
   * Shows the row dimmed and makes it do nothing: it does not react to the
   * pointer, and Tab skips it. Use it for a page that is not ready yet, or
   * not open to this user.
   */
  disabled?: boolean;
  /**
   * A number at the end of the row. `countStyle` sets how it looks. While
   * the menu is narrowed to icons the number is hidden, and a `chip` count
   * leaves a dot on the icon's corner.
   */
  count?: number;
  /**
   * How `count` looks. `plain` (the default) is a total, such as 122
   * clusters. `chip` is filled and stands for things that wait for the user,
   * such as 2 running tasks; it hides at 0.
   */
  countStyle?: 'plain' | 'chip';
}

/** A group of rows in the side menu, under a heading. */
export interface SidebarGroup {
  /** A key that no other group in the menu has. */
  key: Key;
  /** The group's heading. Leave it out for a group without a heading. */
  label?: string;
  /** The rows. A group with no rows left to show is not shown. */
  children: SidebarItem[];
  /** Leaves the whole group out of the menu, with its rows. */
  hidden?: boolean;
  /**
   * Moves the group to the bottom of the menu, for example for pages that
   * stand apart from the rest.
   */
  pinned?: boolean;
  /**
   * Lets the user close and open the group: its heading gets an arrow, and
   * a click on it hides or shows the rows. The menu's
   * `v-model:expandedKeys` holds the open groups. Works only with a
   * `label`. While the menu is narrowed to icons, every row shows, whether
   * the group is closed or not.
   */
  collapsible?: boolean;
}
