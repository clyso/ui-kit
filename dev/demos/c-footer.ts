import { CFooter } from '../../src';
import type { ComponentDemo } from '../types';

export const cFooterDemo: ComponentDemo = {
  name: 'CFooter',
  summary:
    'The footer is the bottom part of every page. It holds a row of links (About, Privacy, Contact), a row of small details such as the copyright, the address and the build, and the CLYSO wordmark. It is not fixed to the screen: it scrolls with the page. Put it in the `footer` slot of `CLayout`. On a short page it stays at the bottom of the screen, and on a long page it comes after the content. Pass the links as `items` and the details in the `meta` slot.',
  component: CFooter,
  frames: [
    {
      title: 'Footer of a short page',
      description:
        'The links come from `items`. A link with `href` opens in a new tab, a link with `to` goes to a page of the app, and a link with neither is a button that emits `select`. The row of details under the links comes from the `meta` slot, where each child element is one item. The wordmark is at the end; `markHref` makes it a link.',
      height: 460,
      query: 'short=1&breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        'On a phone, the footer is one centred column with the wordmark on top. If an app has no room for a footer on phones, it can leave the footer out there and put the same links in the `drawer-foot` slot of `CSidebar`.',
      width: 390,
      height: 760,
      query: 'short=1',
    },
    {
      title: 'Centred',
      description:
        'With `centered`, the footer is centred: the wordmark on top, the links and the details under it, each still in one line. Use it on a page without a menu, such as a first-run page or an error page.',
      height: 520,
      query: 'short=1&sidebar=off&bar=minimal&breakpoint=600',
    },
  ],
  examples: [],
};
