import type { Key } from './key';
import type { RouteTo } from './route';

/** One link of the footer's links row. */
export interface FooterLink {
  /** Unique within the row; the label is used when left out. */
  key?: Key;
  /** The link's text, translated by the app. */
  label: string;
  /**
   * An address outside the app (the company's site, the imprint); it opens
   * in a new tab. The address may depend on the language: pass the one for
   * the current locale.
   */
  href?: string;
  /** A page of the app: a path or a named route. */
  to?: RouteTo;
}
