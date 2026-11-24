import type { Component } from 'vue';
import { CDataTable } from '../../src';
import { BUCKETS } from './table-data';
import TablePages from './live/TablePages.vue';
import tablePagesSource from './live/TablePages.vue?raw';
import TableActions from './live/TableActions.vue';
import tableActionsSource from './live/TableActions.vue?raw';
import TableBasic from './live/TableBasic.vue';
import tableBasicSource from './live/TableBasic.vue?raw';
import TableBulk from './live/TableBulk.vue';
import tableBulkSource from './live/TableBulk.vue?raw';
import TableCells from './live/TableCells.vue';
import tableCellsSource from './live/TableCells.vue?raw';
import TableFormat from './live/TableFormat.vue';
import tableFormatSource from './live/TableFormat.vue?raw';
import TableMore from './live/TableMore.vue';
import tableMoreSource from './live/TableMore.vue?raw';
import TableOpen from './live/TableOpen.vue';
import TablePage from './live/TablePage.vue';
import tablePageSource from './live/TablePage.vue?raw';
import tableOpenSource from './live/TableOpen.vue?raw';
import TableOpenButton from './live/TableOpenButton.vue';
import TableRefresh from './live/TableRefresh.vue';
import tableRefreshSource from './live/TableRefresh.vue?raw';
import tableOpenButtonSource from './live/TableOpenButton.vue?raw';
import TableSelect from './live/TableSelect.vue';
import tableSelectSource from './live/TableSelect.vue?raw';
import TableSizes from './live/TableSizes.vue';
import tableSizesSource from './live/TableSizes.vue?raw';
import TableSort from './live/TableSort.vue';
import tableSortSource from './live/TableSort.vue?raw';
import TableStates from './live/TableStates.vue';
import tableStatesSource from './live/TableStates.vue?raw';
import TableWide from './live/TableWide.vue';
import tableWideSource from './live/TableWide.vue?raw';
import type { ComponentDemo } from '../types';

const live = (component: Component, source: string) => ({
  items: [],
  live: { component, source },
});

export const cDataTableDemo: ComponentDemo = {
  name: 'CDataTable',
  summary:
    'A table of records: buckets, users, tasks. Give it `columns` as data and `rows`; draw a cell or a heading of your own in a slot named after its column (`#cell-status`, `#head-size`). Sorting, selection and opened rows are `v-model`s; `clickable` rows open a record; `loading`, `error` and an empty list show their own states. The examples go from the least a table needs to what an app adds.',
  // Generic over the row, which the demo type cannot carry.
  component: CDataTable as Component,
  playgroundProps: {
    columns: [
      { key: 'name', label: 'Bucket', sortable: true },
      { key: 'cluster', label: 'Cluster', sortable: true },
      { key: 'owner', label: 'Owner' },
      {
        key: 'objects',
        label: 'Objects',
        kind: 'number',
        align: 'right',
        sortable: true,
      },
    ],
    rows: BUCKETS,
    rowKey: 'id',
    label: 'Buckets',
  },
  playgroundNames: { columns: 'columns', rows: 'buckets' },
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'The least a table needs',
      description:
        '`columns`, `rows`, `row-key` and a `label`. A column’s `key` is the row field it shows; its `label` is the heading. Nothing else is on: no sorting, no checkboxes, no chevrons, rows do not react to a click.',
      ...live(TableBasic, tableBasicSource),
    },
    {
      title: 'Numbers, ids and text from a value',
      description:
        '`format` turns a value into the cell’s text (1204331 → 1,204,331; true → On). `kind: "number"` puts digits in the code font so they line up; `align: "right"` for what is compared by size. `kind: "id"` sets an id in the code font, dimmed. `width` fixes a column; the others share the rest.',
      ...live(TableFormat, tableFormatSource),
    },
    {
      title: 'Cells and headings with markup',
      description:
        'A slot named after a column draws its cells: `#cell-name` sets the name in bold, `#cell-status` a tag, `#cell-cluster` two values in one cell. `#head-cluster` writes that column’s heading. A slot gets `row`, typed from the rows.',
      ...live(TableCells, tableCellsSource),
    },
    {
      title: 'Sorting',
      description:
        '`sortable: true` sorts a column by its value; a function sorts by your own order (Status: worst first). A click on a heading goes none → ascending → descending → none; the arrow is always drawn, dim at rest. `v-model:sort` holds the column and the order: here the table opens sorted by size, largest first. With rows sorted on the server, `manual-sort` only reports the change.',
      ...live(TableSort, tableSortSource),
    },
    {
      title: 'Clickable rows and row actions',
      description:
        '`clickable` makes a row react to a click and emit `row-click`, for a row that opens a drawer; `row-to` instead makes it a link to a page. A column with `kind: "actions"` holds buttons, filled in `#cell-actions`: a click on a button is the button’s, and a click that misses one in that cell does nothing.',
      ...live(TableActions, tableActionsSource),
    },
    {
      title: 'Rows that open, with chevrons',
      description:
        'An `#expanded` slot gives each row a chevron at the left that opens it under itself. `v-model:expanded` holds the open rows’ keys (here Photos starts open); `row-expandable` takes the chevron off rows with nothing to show (Videos, offline). `row-label` names a row for its chevron: “Open Photos”.',
      ...live(TableOpen, tableOpenSource),
    },
    {
      title: 'Rows that open from a button, no chevrons',
      description:
        '`:expand-column="false"` leaves the chevron column out: a control of the row opens it instead. A cell slot gets `expanded` and `toggleExpanded`, so the Edit button opens and closes its row, and `#expanded` gets `collapse` for a Done button. `single` keeps one row open at a time.',
      ...live(TableOpenButton, tableOpenButtonSource),
    },
    {
      title: 'Selecting rows',
      description:
        '`selectable` puts a checkbox on each row and one in the header; `v-model:selected` holds the selected keys (shown under the table). The header box selects the rows shown, never more. `row-selectable` turns single rows off (Videos, offline: a disabled box); `row-label` names each box for a screen reader: “Select Photos”.',
      ...live(TableSelect, tableSelectSource),
    },
    {
      title: 'Actions on the selected rows',
      description:
        'There is no selection bar: the actions are plain buttons in the row above the table, those on the selected rows on the left, the list’s own (Add) on the right. They are disabled, not hidden, while nothing is selected, so nothing moves when a row is. Each carries the count of rows it would touch in a neutral `CBadge` on its corner, counted from `v-model:selected` (Pause skips the offline ones); the badge goes at 0, and the button’s name says the count to a screen reader.',
      ...live(TableBulk, tableBulkSource),
    },
    {
      title: 'Sizes',
      description:
        'A table’s size is its row height, set by `density`: `compact` for a log or an audit read in bulk, `cozy` (the default) for most lists, `comfortable` for a short list read slowly. Left out, the table follows the page’s density. There is no other size: the text and the controls follow the density too.',
      ...live(TableSizes, tableSizesSource),
    },
    {
      title: 'Loading, empty, nothing matching, failed',
      description:
        'One frame, the header in place. `loading` with no rows yet draws skeleton rows; with rows, they stay under a spinner (next example). No rows: `#empty` says what is missing and how to add the first; with `filtered` it says nothing matches instead — never the same message. `error` says what failed and offers Retry (`retry`). Each has a default and a slot; a slot gets the `size` the table would use, for a `CResult` of its own. The results are `md` here: `result-size="auto"`, the default, makes them `sm` only in a table narrower than 480 px (a card, a drawer).',
      ...live(TableStates, tableStatesSource),
    },
    {
      title: 'Refreshing',
      description:
        '`loading` while rows are there: they stay in place, dimmed and out of reach, with a spinner over the body (as `CLoading`); the header stays live. The spinner waits 200 ms, so a fast answer shows nothing, and once shown stays at least 300 ms. `loading-label` is what a screen reader hears.',
      ...live(TableRefresh, tableRefreshSource),
    },
    {
      title: 'A table that is the whole page',
      description:
        'When the table is all a page shows, its empty and failed results are the page’s: `result-size="lg"` makes them as big as an empty page’s, the title in the display font, with the empty and failed illustrations in the built-in ones. Here `#empty` puts a result of its own in, with the illustration, a line on what a bucket is and the button that adds the first.',
      ...live(TablePage, tablePageSource),
    },
    {
      title: 'Narrow: scrolls sideways, the name and the actions stay',
      description:
        'A column’s `minWidth` is the narrowest it gets; past that the table scrolls inside its frame, not the page. `sticky: "start"` keeps the name in view and `sticky: "end"` the actions; a seam shows while something is under them, a fade where no column sticks. `max-height` makes the table scroll on its own with the header in place.',
      ...live(TableWide, tableWideSource),
    },
    {
      title: 'Pages',
      description:
        'A long table split into pages: a `CPagination` in the row under it, the count on the left. The app slices the rows for the page, or asks the server for it. For a list that grows as it scrolls instead, see the next example.',
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'More rows as it scrolls',
      description:
        '`has-more` says more rows wait past the last one: near the end the table emits `load-more`, and `loading-more` puts skeleton rows under the last row while the next page comes. It asks again on its own when a page is too short to scroll. Here the table scrolls inside `max-height`; without it, the page’s scroll does. The table never sorts what it has not read: with more on the server, sort there (`manual-sort`).',
      ...live(TableMore, tableMoreSource),
    },
  ],
};
