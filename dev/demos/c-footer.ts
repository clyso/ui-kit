import { CFooter } from '../../src';
import type { ComponentDemo } from '../types';

export const cFooterDemo: ComponentDemo = {
  name: 'CFooter',
  summary:
    "The foot of every page, never fixed: a row of links, a row of meta (copyright, address, build) and the CLYSO wordmark. In `CLayout`'s `footer` slot it sits at the bottom of the screen on a short page and after the content on a long one.",
  component: CFooter,
  frames: [
    {
      title: 'At the foot of a short page',
      description:
        'Links (`links`: an `href` opens in a new tab, a `to` is a page of the app, neither makes a button that emits `select`), the meta row under them (`meta` slot: each child one item, the hairlines drawn for you), the wordmark at the end (`markHref` makes it a link).',
      height: 460,
      query: 'short=1&breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        "One centred column, the wordmark on top. An app that has no room for a footer on a phone can leave it out there and put the same links in the menu drawer's `drawer-foot`.",
      width: 390,
      height: 760,
      query: 'short=1',
    },
    {
      title: 'Centred',
      description:
        '`centered`: the stacked layout on a wide screen too, for a page with no menu such as sign-in.',
      height: 520,
      query: 'short=1&sidebar=off&bar=minimal&breakpoint=600',
    },
  ],
  examples: [],
};
