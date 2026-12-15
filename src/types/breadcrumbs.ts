import type { Key } from './key';
import type { IconName } from '../icons/registry';
import type { RouteTo } from './route';

/** One step of the trail. The last one is the current page. */
export interface BreadcrumbItem {
  /** A unique key for the step within the trail. When left out, the label and position are used. */
  key?: Key;
  /** The text of the step. It is not shown while `loading` is on. */
  label: string;
  /**
   * Where the step links to: a path or a named route
   * (`{ name: 'cluster', params: { id: 7 } }`). When left out, the step is
   * plain text, for a level that has no page of its own ("S3 Management").
   */
  to?: RouteTo;
  /** An icon shown before the label. */
  icon?: IconName;
  /**
   * Draws the step as a pill. Use it for the step that names the object the
   * page is about, such as the current cluster, so the user finds it at a
   * glance.
   */
  pill?: boolean;
  /** The label is not known yet (for example, an id is still being resolved to a name). A placeholder is shown in its place. */
  loading?: boolean;
}
