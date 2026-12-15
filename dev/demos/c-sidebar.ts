import { CSidebar } from '../../src';
import { FOLDING_MENU } from '../previews/menu';
import type { ComponentDemo } from '../types';

export const cSidebarDemo: ComponentDemo = {
  name: 'CSidebar',
  summary:
    'The side menu is the main navigation of an app: a column of links to its pages along the left edge, sorted into groups under headings. Use it in the `sidebar` slot of a `CLayout` when the app has more pages than fit in the top bar. You describe the menu as data in `groups`. Each group holds rows, and each row has a label, an icon, a link (`to` for a route, `href` for an address) and, if needed, a count. The row of the current page is marked by itself. The user can narrow the menu to a column of icons (`v-model:collapsed`); with `:collapsed-width="0"` it slides over the page instead. On a phone the menu opens as a drawer over the page.',
  component: CSidebar,
  // Fleet and More fold here: click their headings.
  playgroundProps: { groups: FOLDING_MENU },
  playgroundNames: { groups: 'menu' },
  frames: [
    {
      title: 'The full menu',
      description:
        "The row of the current page is marked. Here it is Clusters, and it stays marked on every page under `/clusters`. A row’s `count` shows a total. With `countStyle: 'chip'` the count is filled, stands for things that wait for the user, and hides at 0. A group with `pinned` goes to the bottom of the menu, as Console does here. Docs has an `href` and `external`, so it opens in a new tab.",
      height: 640,
      query: 'path=/clusters/7&breakpoint=600',
    },
    {
      title: 'Groups that fold',
      description:
        'Give a group `collapsible` and its heading gets an arrow at the end. Click the heading, or press [[enter]] or [[space]] on it, to hide the group’s rows; do it again to show them. `v-model:expandedKeys` holds the keys of the open groups. Save it if the groups should stay as the user left them on the next visit; without it, every group starts open. A group opens by itself when it holds the current page. Here no group was saved as open, and More opened because the current page is Alerts. Console has no `collapsible`, so it always stays open. When the menu is narrowed to icons, all rows show.',
      height: 640,
      query: 'groups=collapsible&expanded=&path=/alerts&breakpoint=600',
    },
    {
      title: 'Narrowed to icons',
      description:
        'The button at the bottom of the menu narrows it to a column of icons, and the page gets more room. When the user points at the icons, or moves the focus into them with [[tab]], the full menu opens over the page. Bind `v-model:collapsed` and save it to keep the user’s choice.',
      height: 640,
      query: 'collapsed=1&path=/servers&breakpoint=600',
    },
    {
      title: 'A menu that slides over the page',
      description:
        'With `:collapsed-width="0"` the menu does not narrow to icons and never takes the page\'s room: the page has the full width. The narrow tab at the left edge opens the menu over the page and closes it. [[mod+b]] also opens and closes it, as the tab’s tooltip shows. The menu also closes when the user picks a row, clicks outside it or presses [[esc]]. A closed menu cannot be reached with [[tab]], and screen readers skip it. Press the tab to open the menu.',
      height: 640,
      query: 'collapsedWidth=0&collapsed=1&path=/servers&breakpoint=600',
    },
    {
      title: 'Phone',
      description:
        'On a phone the menu is a drawer that slides over the page and the header. The menu button in the header opens it. The drawer takes the focus, and it closes on [[esc]], on a tap on the dimmed page behind it, or when the user chooses a row. Tap the menu button to try it.',
      width: 390,
      height: 720,
    },
  ],
  examples: [],
};
