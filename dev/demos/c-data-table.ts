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
import TableContextMenu from './live/TableContextMenu.vue';
import tableContextMenuSource from './live/TableContextMenu.vue?raw';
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
import TableResize from './live/TableResize.vue';
import tableResizeSource from './live/TableResize.vue?raw';
import tableOpenButtonSource from './live/TableOpenButton.vue?raw';
import TableSelect from './live/TableSelect.vue';
import tableSelectSource from './live/TableSelect.vue?raw';
import TableSizes from './live/TableSizes.vue';
import tableSizesSource from './live/TableSizes.vue?raw';
import TableSort from './live/TableSort.vue';
import tableSortSource from './live/TableSort.vue?raw';
import TableStates from './live/TableStates.vue';
import tableStatesSource from './live/TableStates.vue?raw';
import TableVirtual from './live/TableVirtual.vue';
import tableVirtualSource from './live/TableVirtual.vue?raw';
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
    'A table of records: buckets, users, tasks. Give it `columns` and `data`; draw a cell of your own, or add to a heading beside its label, in a slot named after its column (`#cell-status`, `#head-size`). Sorting, selection, opened rows and the widths of `resizable` columns are `v-model`s; `clickable` rows open a record, and `row-context-menu` gives a row a menu on right-click; `loading`, `error` and an empty list show their own states. The examples go from the least a table needs to what an app adds.',
  // Generic over the row, which the demo type cannot carry.
  component: CDataTable as Component,
  // `virtual-scroll` draws the rows in sight of a table that scrolls on
  // its own.
  playgroundPropsShape: ({ virtualScroll, maxHeight }) =>
    virtualScroll && (maxHeight === undefined || maxHeight === '')
      ? { maxHeight: 240 }
      : undefined,
  playgroundProps: {
    columns: [
      { key: 'name', label: 'Bucket', sortable: true, resizable: true },
      { key: 'cluster', label: 'Cluster', sortable: true, resizable: true },
      { key: 'owner', label: 'Owner', resizable: true },
      {
        key: 'objects',
        label: 'Objects',
        type: 'number',
        align: 'right',
        sortable: true,
      },
    ],
    data: BUCKETS,
    rowKey: 'id',
    ariaLabel: 'Buckets',
    // A right-click on a row opens these.
    rowContextMenu: () => [
      { key: 'open', label: 'Open', icon: 'external-link' },
      { key: 'rename', label: 'Rename', icon: 'edit' },
      { type: 'divider', key: 'divider' },
      { key: 'delete', label: 'Delete', icon: 'trash', danger: true },
    ],
  },
  playgroundNames: {
    columns: 'columns',
    data: 'buckets',
    rowContextMenu: 'menuOf',
  },
  playgroundEvents: { 'context-menu-select': 'run' },
  playgroundScript: `import { ref } from 'vue';
import {
  CDataTable,
  type DropdownOption,
  type Key,
  type TableColumn,
} from '@clyso/ui-kit';

interface Bucket {
  id: string;
  name: string;
  cluster: string;
  owner: string;
  objects: number;
}

// The rows, from the app's API.
const buckets: Bucket[] = [];

const columns: TableColumn<Bucket>[] = [
  { key: 'name', label: 'Bucket', sortable: true, resizable: true },
  { key: 'cluster', label: 'Cluster', sortable: true, resizable: true },
  { key: 'owner', label: 'Owner', resizable: true },
  {
    key: 'objects',
    label: 'Objects',
    type: 'number',
    align: 'right',
    sortable: true,
  },
];

// A right-click on a row opens these.
function menuOf(bucket: Bucket): DropdownOption[] {
  return [
    { key: 'open', label: 'Open', icon: 'external-link' },
    { key: 'rename', label: 'Rename', icon: 'edit' },
    { type: 'divider', key: 'divider' },
    { key: 'delete', label: 'Delete', icon: 'trash', danger: true },
  ];
}

// Open, rename or delete this one bucket.
function run(key: Key, bucket: Bucket): void {}`,
  // Dragged in the playground, the widths show in its code.
  playgroundModels: ['columnWidths'],
  playgroundStyle: 'width: 100%',
  examples: [
    {
      title: 'The least a table needs',
      description:
        "`columns`, `data`, `row-key` and an `aria-label`. A column’s `key` is the row field it shows; its `label` is the heading. A cell with no value (`null`, `undefined` or `''`) shows a muted dash, as a `CDescriptionItem` does: Reports has no owner. Nothing else is on: no sorting, no checkboxes, no chevrons, rows do not react to a click.",
      ...live(TableBasic, tableBasicSource),
    },
    {
      title: 'Numbers, ids and text from a value',
      description:
        '`format` turns a value into the cell’s text (1204331 → 1,204,331; true → On). `type: "number"` puts digits in the code font so they line up; `align: "right"` for what is compared by size. `type: "id"` sets an id in the code font, dimmed. `width` fixes a column, its padding included; the others share the rest. `minWidth` is the narrowest a column gets. A number or an id never wraps.',
      ...live(TableFormat, tableFormatSource),
    },
    {
      title: 'Cells and headings with markup',
      description:
        'A slot named after a column draws its cells: `#cell-name` sets the name in bold, `#cell-status` a tag, `#cell-cluster` two values in one cell. `#head-<key>` draws beside the column’s `label`, which stays: `#head-cluster` adds “· city”, `#head-objects` a `CHelpTip` in a sortable heading, pressed on its own, the sort button named by the `label` alone. A slot gets `row`, typed from the rows.',
      ...live(TableCells, tableCellsSource),
    },
    {
      title: 'Sorting',
      description:
        '`sortable: true` sorts a column by its value; a function sorts by your own order (Status: worst first). A click on a heading goes none → ascending → descending → none. `v-model:sort` holds the column and the order: here the table opens sorted by size, largest first. With rows sorted on the server, `manual-sort` only reports the change.',
      ...live(TableSort, tableSortSource),
    },
    {
      title: 'Clickable rows and row actions',
      description:
        '`clickable` makes a row react to a click and emit `row-click`, for a row that opens a drawer; `row-to` instead makes it a link to a page, as in the second table. The first column with a heading carries the row’s button or link, which the keyboard reaches with [[tab]] (a link opens in a new tab from its menu, too); keep that column’s `#cell-<key>` slot free of anything to press. A column with `type: "actions"` holds buttons, filled in `#cell-actions`: a click on a button is the button’s, and a click that misses one in that cell does nothing.',
      ...live(TableActions, tableActionsSource),
    },
    {
      title: 'Rows that open, with chevrons',
      description:
        'An `#expanded` slot gives each row a chevron at the left that opens it under itself. `v-model:expanded-row-keys` holds the open rows’ keys (here Photos starts open); `row-expandable` takes the chevron off rows with nothing to show (Videos, offline). `row-label` names a row for its chevron: “Open Photos”.',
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
        '`checkable` puts a checkbox on each row and one in the header; `v-model:checked-row-keys` holds the selected keys (shown under the table). The header box selects the rows shown, never more. `row-checkable` turns single rows off (Videos, offline: a disabled box); `row-label` names each box for a screen reader: “Select Photos”.',
      ...live(TableSelect, tableSelectSource),
    },
    {
      title: 'Actions on the selected rows',
      description:
        'Put the actions in the row above the table: those on the selected rows on the left, the list’s own (Add) on the right. Disable them, rather than hide them, while nothing is selected. Each shows the count of rows it would touch in a neutral `CBadge` on its corner, counted from `v-model:checked-row-keys` (Pause skips the offline ones), and says the count in its `aria-label`.',
      ...live(TableBulk, tableBulkSource),
    },
    {
      title: 'A context menu on a row',
      description:
        '`row-context-menu` gives a row’s commands, as a `CDropdown`’s `options`. A right-click on the row opens them where it was pressed; [[shift+f10]] or the menu key on a control in the row, its checkbox here, opens them under that control, and [[esc]] closes them and gives the focus back. `context-menu-select` gives the command’s key and the row. The menu acts on the row pressed alone, checked or not: Photos and Backups stay checked. Its row stays lit while it is open. A phone has no right-click (Android opens the menu on a long press, an iPhone does not), and a row with nothing to focus has no key for it: put the same commands in the row’s actions too, as the ⋮ button does here. A field in a row keeps the browser’s own menu.',
      ...live(TableContextMenu, tableContextMenuSource),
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
        '`loading` while rows are there keeps them in place, dimmed and out of reach, under a spinner; the header stays live. A fast answer shows no spinner at all. `loading-label` is what a screen reader hears.',
      ...live(TableRefresh, tableRefreshSource),
    },
    {
      title: 'A table that is the whole page',
      description:
        'When the table is all a page shows, `result-size="lg"` makes its empty and failed results page-sized, with their illustrations. Here `#empty` puts in a `CResult` of its own: a line on what a bucket is and the button that adds the first.',
      ...live(TablePage, tablePageSource),
    },
    {
      title: 'Narrow: scrolls sideways, the name and the actions stay',
      description:
        'A column’s `minWidth` is the narrowest it gets, its padding included; past that the table scrolls inside its frame, not the page. `sticky: "start"` keeps the name in view and `sticky: "end"` the actions. `max-height` makes the table scroll on its own with the header in place.',
      ...live(TableWide, tableWideSource),
    },
    {
      title: 'Column widths set by hand',
      description:
        '`resizable: true` gives a column a handle on the right edge of its heading: drag it, or reach it with [[tab]] and move it with [[left]] and [[right]]; [[home]] and [[end]] take it to its narrowest and widest. It goes no narrower than the column’s `minWidth` and no wider than its `maxWidth` (Bucket: 120 to 320 px); left out, 48 px and the width of the table’s frame. `v-model:column-widths` holds the widths by column key, shown under the table: save it with the user’s settings and give it back to keep them. A width there takes the place of the column’s `width`, and `{}` brings back the app’s own (Reset widths). A column with no width, Size here, takes the room the others leave; past the frame, the table scrolls sideways with its sticky columns in place. A column the picker hides keeps its width for when it comes back.',
      ...live(TableResize, tableResizeSource),
    },
    {
      title: 'Pages',
      description:
        'A long table split into pages: a `CPagination` in the row under it, the count on the left. The table holds one page, so the app filters, sorts and slices the rows, or asks the server for the page: `total` is the number of rows that match, a new search or sort goes back to page 1, and `manual-sort` leaves the order to the app, which sorts every matching row before it cuts the page. For a list that grows as it scrolls instead, see the next example.',
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'More rows as it scrolls',
      description:
        '`has-more` says more rows wait past the last one: near the end the table emits `load-more`, and `loading-more` puts skeleton rows under the last row while the next page comes. It asks again on its own when a page is too short to scroll. Here the table scrolls inside `max-height`; without it, the page’s scroll does. With more rows on the server, sort there too (`manual-sort`).',
      ...live(TableMore, tableMoreSource),
    },
    {
      title: 'Thousands of rows',
      description:
        '`virtual-scroll` draws only the rows in sight of a table with `max-height`, and a few past each edge: here 10,000 objects show at once and scroll smoothly. Each row is taken to be as tall as the first ones drawn, which follows the density, so keep a row to one line. The rest works as in any table: sorting, the sticky header and column, the checkboxes (the header box checks all 10,000, drawn or not), `loading` and the empty state. A screen reader hears how many rows there are and which one it is on. Rows do not open (`#expanded`) in such a table. [[tab]] reaches the controls of the rows drawn; to go further, scroll the table from its frame with the arrows and [[pagedown]]. The row holding the focus stays drawn while the table scrolls away from it.',
      ...live(TableVirtual, tableVirtualSource),
    },
  ],
};
