import { CPagination } from '../../src';
import TablePages from './live/TablePages.vue';
import tablePagesSource from './live/TablePages.vue?raw';
import PagesFromServer from './live/PagesFromServer.vue';
import pagesFromServerSource from './live/PagesFromServer.vue?raw';
import type { ComponentDemo } from '../types';

export const cPaginationDemo: ComponentDemo = {
  name: 'CPagination',
  summary:
    'Pages of a long list: the arrows, the page numbers and, with `page-sizes`, how many rows a page holds. The page and the size are `v-model`s; the app slices the rows, or asks the server for that page.',
  component: CPagination,
  playgroundProps: { total: 240, pageSizes: [10, 25, 50] },
  examples: [
    {
      title: 'Under a table',
      description:
        'In the row under the table: the count on the left, in the app’s own words (“1,284 users”), the pagination on the right. Past seven pages it always takes seven places — the first, the last, the ones round the current page and gaps — so the arrows never move under the pointer. A new page size keeps the first row of the page in view. When rows go and the page is past the last one, it moves to the last. On a phone only the arrows, the current page and the size stay.',
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'Alone',
      description:
        'With no `page-sizes`, no select. One page still shows, with both arrows off, so the row under a table keeps its height.',
      items: [
        { props: { total: 240, page: 7 } },
        { props: { total: 60, page: 3 } },
        { props: { total: 8, page: 1 } },
      ],
    },
    {
      title: 'Hundreds of pages',
      description:
        'A gap stands for the pages it hides. Rest the pointer on it, click it, or press [[enter]] or [[down]] on it: the list of those pages opens above the row, five at a time with a scroll, the hundred nearest the pages shown, and picking one goes there. The gap goes nowhere on its own.',
      items: [{ props: { total: 128_400, page: 2_140 } }],
    },
    {
      title: 'Pages from the server',
      description:
        'The server holds the rows: watch the page and the size, ask for that page, and show the table `loading` meanwhile. The rows on screen stay, dimmed, until the next ones come, so nothing jumps.',
      items: [],
      live: { component: PagesFromServer, source: pagesFromServerSource },
    },
  ],
};
