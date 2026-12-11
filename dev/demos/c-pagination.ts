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
        'Put it in the row under the table: the count on the left, in the app’s own words (“1,284 users”), the pagination on the right. `total` is the number of rows that match the search; `v-model:page` and `v-model:page-size` give the slice to show. A new search or sort goes back to page 1, and the app sorts every matching row before it cuts the page, the table set to `manual-sort`: the same example as `CDataTable`’s Pages. On a phone only the arrows, the current page and the size stay.',
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'Alone',
      description:
        'Without `page-sizes` there is no size select. A single page still shows, with both arrows off.',
      items: [
        { props: { total: 240, page: 7 } },
        { props: { total: 60, page: 3 } },
        { props: { total: 8, page: 1 } },
      ],
    },
    {
      title: 'Hundreds of pages',
      description:
        'A gap stands for the pages it hides. Rest the pointer on it, click it, or press [[enter]] or [[down]] on it: a list of those pages opens, and picking one goes there.',
      items: [{ props: { total: 128_400, page: 2_140 } }],
    },
    {
      title: 'Pages from the server',
      description:
        'When the server holds the rows, watch the page and the size, ask for that page, and set the table’s `loading` meanwhile.',
      items: [],
      live: { component: PagesFromServer, source: pagesFromServerSource },
    },
  ],
};
