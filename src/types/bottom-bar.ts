import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One place in the phone's bottom bar. */
export interface BottomBarItem {
  /** Identifies the item. It must be unique within the bar. */
  key: Key;
  /** The name shown under the icon. Keep it short: there is room for one word. */
  label: string;
  /** The icon of the item. */
  icon: IconName;
  /**
   * The page the item leads to: a path or a named route. The item is then a
   * `RouterLink`. When left out, the item is a button that emits `select`,
   * for something that is not a page, such as a pane or a picker.
   */
  to?: RouteTo;
  /**
   * Highlights the item as the place where the user is. When left out on an
   * item with `to`, the current path decides, according to `match`.
   */
  active?: boolean;
  /**
   * How an item with `to` is compared with the current path. `prefix` (the
   * default): the item is highlighted on its own page and on every page
   * below it (`/clusters` on `/clusters/7`). `exact`: only on its own page.
   * Use `exact` for a home item (`/`).
   */
  match?: 'prefix' | 'exact';
  /** A number on the corner of the icon, such as how many items wait there. It is hidden at 0. */
  count?: number;
  /**
   * The colour of the count: `primary` for news (new replies), `warning`
   * for something that waits for the user (approvals). `primary` by
   * default.
   */
  countColor?: 'primary' | 'warning';
  /**
   * What the count means, read by screen readers after the label ("2 new
   * replies"). When left out, only the number is read.
   */
  countLabel?: string;
  /** Hides the item from the bar. */
  hidden?: boolean;
}
