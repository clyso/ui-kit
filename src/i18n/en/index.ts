import { charts } from './charts';
import { common } from './common';
import { data } from './data';
import { display } from './display';
import { feedback } from './feedback';
import { forms } from './forms';
import { navigation } from './navigation';
import { pickers } from './pickers';

/**
 * The kit's words in English: the locale every component falls back to,
 * and the one a translation starts from. A section per component (`select`,
 * `dataTable`), `common` for the words many share.
 */
export const en = {
  /** The language tag (BCP 47) dates and numbers are written in. */
  code: 'en',
  common,
  ...navigation,
  ...forms,
  ...pickers,
  ...display,
  ...data,
  ...charts,
  ...feedback,
};
