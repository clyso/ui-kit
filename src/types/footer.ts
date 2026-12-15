import type { Key } from './key';
import type { RouteTo } from './route';

/** One link in the footer's row of links. */
export interface FooterLink {
  /** A unique key for the link within the row. When left out, the label is used. */
  key?: Key;
  /** The text of the link. The app passes it already translated. */
  label: string;
  /**
   * An address outside the app, such as the company's site or the imprint.
   * It opens in a new tab. If the address depends on the language, pass the
   * one for the current locale.
   */
  href?: string;
  /** A page of the app, as a path or a named route. */
  to?: RouteTo;
}
