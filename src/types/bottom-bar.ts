import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One place in the phone's bottom bar. */
export interface BottomBarItem {
  /** Unique within the bar; `select` carries it. */
  key: Key;
  /** The place's name under the icon, short: one word fits. */
  label: string;
  /** The place's icon. */
  icon: IconName;
  /**
   * The page it leads to, a path or a named route: the item is a
   * `RouterLink`. Left out, the item is a button that emits `select`, for
   * a place that is not a page (a pane, a picker).
   */
  to?: RouteTo;
  /**
   * The reader is at this place: the item is lit. Left out for a `to`
   * item, the current path decides, by `match`.
   */
  active?: boolean;
  /**
   * How a `to` item matches the current path: `prefix` (the default) also
   * lights it on every page below it (`/clusters` on `/clusters/7`),
   * `exact` only on its own. Give a home item (`/`) `exact`.
   */
  match?: 'prefix' | 'exact';
  /** A number on the icon's corner: what waits there. Hidden at 0. */
  count?: number;
  /**
   * The count's colour: `primary` for news (new replies), `warning` for
   * what waits on the reader (approvals). `primary` by default.
   */
  countColor?: 'primary' | 'warning';
  /**
   * What the count means, read out after the label ("2 new replies"). Left
   * out, the number alone is read.
   */
  countLabel?: string;
  /** Left out of the bar. */
  hidden?: boolean;
}
