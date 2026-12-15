import { CPagination } from '../../src';
import TablePages from './live/TablePages.vue';
import tablePagesSource from './live/TablePages.vue?raw';
import PagesFromServer from './live/PagesFromServer.vue';
import pagesFromServerSource from './live/PagesFromServer.vue?raw';
import type { ComponentDemo } from '../types';

export const cPaginationDemo: ComponentDemo = {
  name: 'CPagination',
  summary:
    'Pagination splits a long list into pages and lets the user move between them. It shows previous and next arrows, the page numbers and, with `page-sizes`, a select for the number of rows per page. Use it under a table or a list that is too long to show at once. Pass the number of rows as `total`, and bind `v-model:page` and `v-model:page-size`. The component does not cut the rows itself: the app shows the rows of the current page, or requests that page from the server.',
  component: CPagination,
  playgroundProps: { total: 240, pageSizes: [10, 25, 50] },
  examples: [
    {
      title: 'Under a table',
      description:
        "Put the pagination in a row under the table, with the count in the app's own words (“1,284 users”) on the left and the pagination on the right. `total` is the number of rows that match the search. `v-model:page` and `v-model:page-size` tell the app which rows to show. A new search or sort returns to page 1. The app sorts all matching rows before it takes the rows of the page, so the table is set to `manual-sort`. This is the same example as Pages in `CDataTable`. On a phone, only the arrows, the current page and the size select are shown.",
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'Without a page size select',
      description:
        'Without `page-sizes`, there is no select for the page size. When everything fits on one page, the pagination is still shown, with both arrows disabled.',
      items: [
        { props: { total: 240, page: 7 } },
        { props: { total: 60, page: 3 } },
        { props: { total: 8, page: 1 } },
      ],
    },
    {
      title: 'Hundreds of pages',
      description:
        'When there are many pages, a gap (…) replaces the pages that do not fit. Hover over the gap, click it, or focus it and press [[enter]] or [[down]] to open a list of the hidden pages. Pick one to go to that page.',
      items: [{ props: { total: 128_400, page: 2_140 } }],
    },
    {
      title: 'Pages from the server',
      description:
        'When the rows are on the server, watch the page and the page size, and request that page from the server. While the request runs, set `loading` on the table.',
      items: [],
      live: { component: PagesFromServer, source: pagesFromServerSource },
    },
  ],
};
