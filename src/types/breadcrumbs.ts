import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One step of the trail. The last one is the current page. */
export interface BreadcrumbItem {
  /** Unique within the trail; the label is used when left out. */
  key?: Key;
  /** The step's name as shown. Ignored while `loading`. */
  label: string;
  /**
   * The page of this step: a path or a named route
   * (`{ name: 'cluster', params: { id: 7 } }`). Left out, the step is plain
   * text, for a level with no page of its own ("S3 Management").
   */
  to?: RouteTo;
  /** Before the label. */
  icon?: IconName;
  /**
   * Drawn as a pill: the crumb that is the thing the page is about, such as
   * the cluster in scope, so it is found at a glance.
   */
  pill?: boolean;
  /** The label is still loading (an id resolving to a name): a placeholder. */
  loading?: boolean;
}
