import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One row of the side menu. */
export interface SidebarItem {
  /** Unique within the menu. */
  key: Key;
  /** The row's name as shown, and as read out. */
  label: string;
  /** Before the label: it is all that shows when the menu is folded. */
  icon?: IconName;
  /** A route: rendered as vue-router's `RouterLink`. */
  to?: RouteTo;
  /** An address outside the app: a plain `<a>`. */
  href?: string;
  /** Open `href` in a new tab. */
  external?: boolean;
  /**
   * Whether the row is the current page. Leave it out for a `to` row and the
   * router decides, by `match`.
   */
  active?: boolean;
  /**
   * How a `to` row matches the current path: `prefix` (the default) also
   * lights it on every page below it (`/clusters` on `/clusters/7`),
   * `exact` only on its own. Give a root row (`/`) `exact`.
   */
  match?: 'prefix' | 'exact';
  /** Left out of the menu: a page the user's role or the app's flags hide. */
  hidden?: boolean;
  /**
   * Shown but not followed: dimmed, no hover, skipped by Tab — a page that
   * is not there yet, or not for this user.
   */
  disabled?: boolean;
  /**
   * A number at the end of the row. `plain` is a total ("122 clusters");
   * `chip` counts what waits for you ("2 running tasks"), is filled, and
   * hides itself at 0.
   */
  count?: number;
  /** `plain` (the default) or `chip`; see `count`. */
  countStyle?: 'plain' | 'chip';
}

/** A block of rows under a heading. */
export interface SidebarGroup {
  /** Unique within the menu. */
  key: Key;
  /** Its heading. Leave it out for a group with no heading. */
  label?: string;
  /** The rows. A group with none left to show is left out. */
  children: SidebarItem[];
  /** Left out of the menu, rows and all. */
  hidden?: boolean;
  /** Pushed to the foot of the menu: pages that belong to no scope. */
  pinned?: boolean;
  /**
   * The heading opens and closes the rows under it, with a chevron at its
   * end; the open groups are the menu's `v-model:expandedKeys`. Needs a
   * `label`. On the rail every row shows, folded or not.
   */
  collapsible?: boolean;
}
