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
    'A data table shows a list of records in rows and columns, such as buckets, users or tasks, and lets the user sort, select and open them. Use it for any list where each item has the same fields; for the fields of one single item, use `CDescriptionList`. Pass the columns in `columns` and the rows in `data`. To draw a cell yourself, use a slot named after its column (`#cell-status`); to add something next to a heading’s label, use `#head-<key>` (`#head-size`). Sorting, selected rows, opened rows and the widths of `resizable` columns are all `v-model`s, so the app can read and set them. With `clickable`, a row opens a record when clicked, and `row-context-menu` gives a row a menu on right-click. The table has its own views for loading, for an error and for an empty list. The examples start with the least a table needs and go on to what an app usually adds.',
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
        "A table needs `columns`, `data`, `row-key` and an `aria-label`. A column’s `key` is the field of the row it shows, and its `label` is the heading. A cell with no value (`null`, `undefined` or `''`) shows a grey dash, as in a `CDescriptionItem`; here Reports has no owner. Everything else is off: there is no sorting, no checkboxes and no chevrons, and rows do not react to a click.",
      ...live(TableBasic, tableBasicSource),
    },
    {
      title: 'Numbers, ids and formatted values',
      description:
        '`format` turns a value into the text of its cell (1204331 becomes 1,204,331, true becomes On). `type: "number"` shows digits in the code font so that they line up; add `align: "right"` to columns whose values are compared by size. `type: "id"` shows an id in the code font, in a dimmer colour. `width` gives a column a fixed width, padding included, and the other columns share the rest. `minWidth` is the narrowest a column can get. Numbers and ids never wrap to a second line.',
      ...live(TableFormat, tableFormatSource),
    },
    {
      title: 'Custom cells and headings',
      description:
        'A slot named after a column draws that column’s cells: here `#cell-name` shows the name in bold, `#cell-status` shows a tag, and `#cell-cluster` shows two values in one cell. The slot gets the `row`, typed from your rows. `#head-<key>` adds content next to the column’s `label`, which stays: `#head-cluster` adds “· city”, and `#head-objects` adds a `CHelpTip` to a sortable heading. The help tip opens on its own click, and the sort button’s name is still just the `label`.',
      ...live(TableCells, tableCellsSource),
    },
    {
      title: 'Sorting',
      description:
        '`sortable: true` sorts a column by its values; a function instead sorts by your own order (here Status puts the worst first). Each click on a heading moves through: not sorted, ascending, descending, and back to not sorted. `v-model:sort` holds the sorted column and the order; here the table starts sorted by size, largest first. When the server sorts the rows, set `manual-sort`: the table then only reports the change and leaves the order of `data` as it is.',
      ...live(TableSort, tableSortSource),
    },
    {
      title: 'Clickable rows and row actions',
      description:
        '`clickable` makes a row react to a click and emit `row-click`, for example to open a drawer. `row-to` instead turns each row into a link to a page, as in the second table. The row’s button or link sits in the first column that has a heading, and the keyboard reaches it with [[tab]]; a link can also be opened in a new tab from the browser’s menu. Do not put anything clickable in that column’s `#cell-<key>` slot. A column with `type: "actions"` holds buttons, which you put in `#cell-actions`. A click on a button only does what the button does, and a click elsewhere in that cell does nothing.',
      ...live(TableActions, tableActionsSource),
    },
    {
      title: 'Expandable rows with chevrons',
      description:
        'With an `#expanded` slot, each row gets a chevron on the left that opens more content under the row. `v-model:expanded-row-keys` holds the keys of the open rows; here Photos starts open. `row-expandable` removes the chevron from rows that have nothing to show (Videos, which is offline). `row-label` gives each chevron its accessible name, such as “Open Photos”.',
      ...live(TableOpen, tableOpenSource),
    },
    {
      title: 'Rows opened by a button, without chevrons',
      description:
        '`:expand-column="false"` removes the chevron column, so a control in the row opens it instead. A cell slot gets `expanded` and `toggleExpanded`: here the Edit button opens and closes its row. The `#expanded` slot gets `collapse`, used by the Done button. `single` allows only one open row at a time.',
      ...live(TableOpenButton, tableOpenButtonSource),
    },
    {
      title: 'Selecting rows',
      description:
        '`checkable` adds a checkbox to each row and one to the header. `v-model:checked-row-keys` holds the keys of the selected rows, shown under the table. The header checkbox selects only the rows that are shown. `row-checkable` disables the checkbox of single rows (Videos, which is offline). `row-label` gives each checkbox its accessible name for screen readers, such as “Select Photos”.',
      ...live(TableSelect, tableSelectSource),
    },
    {
      title: 'Actions on the selected rows',
      description:
        'Put the actions in a row above the table: the actions on the selected rows on the left, and the actions of the list itself (Add) on the right. While nothing is selected, disable these actions rather than hide them. Each action shows how many rows it would change in a neutral `CBadge` on its corner, counted from `v-model:checked-row-keys` (Pause skips the offline rows), and includes that number in its `aria-label`.',
      ...live(TableBulk, tableBulkSource),
    },
    {
      title: 'A context menu on a row',
      description:
        '`row-context-menu` returns a row’s commands, in the same form as a `CDropdown`’s `options`. A right-click on the row opens the menu where the pointer is. [[shift+f10]] or the menu key, pressed on a control in the row (here its checkbox), opens the menu under that control, and [[esc]] closes it and returns the focus. `context-menu-select` gives the key of the chosen command and the row. The menu acts only on the row it was opened on, whether that row is checked or not: here Photos and Backups stay checked. The row stays highlighted while its menu is open. Phones have no right-click (Android opens the menu on a long press, an iPhone does not), and a row with nothing to focus cannot open it from the keyboard, so put the same commands in the row’s actions too, as the ⋮ button does here. A text field in a row keeps the browser’s own menu.',
      ...live(TableContextMenu, tableContextMenuSource),
    },
    {
      title: 'Sizes',
      description:
        'A table’s size is the height of its rows, set with `density`. Use `compact` for long lists such as a log or an audit trail, `cozy` (the default) for most lists, and `comfortable` for a short list that is read slowly. When left out, the table follows the page’s density. There is no separate size prop: the text and the controls follow the density too.',
      ...live(TableSizes, tableSizesSource),
    },
    {
      title: 'Loading, empty, no matches and errors',
      description:
        'Each state shows in the same frame, with the header in place. `loading` before any rows have arrived shows skeleton rows; when there are rows already, they stay under a spinner (see the next example). With no rows, `#empty` says what is missing and how to add the first one. With `filtered`, it says that nothing matches instead, so the two cases never show the same message. `error` says what failed and offers a Retry button, which emits `retry`. Each state has a default view and a slot; the slot gets the `size` the table would use, for your own `CResult`. Here the results are `md`. With `result-size="auto"`, the default, they become `sm` only in a table narrower than 480 px, such as one in a card or a drawer.',
      ...live(TableStates, tableStatesSource),
    },
    {
      title: 'Refreshing',
      description:
        'When `loading` is set while rows are shown, the rows stay in place, dimmed and not clickable, under a spinner; the header still works. If the answer comes quickly, no spinner shows at all. `loading-label` is what a screen reader announces.',
      ...live(TableRefresh, tableRefreshSource),
    },
    {
      title: 'A table that fills the page',
      description:
        'When the table is the only thing on a page, `result-size="lg"` makes its empty and error views page-sized, with their illustrations. Here `#empty` holds a custom `CResult` with a line that explains what a bucket is and a button that adds the first one.',
      ...live(TablePage, tablePageSource),
    },
    {
      title: 'A narrow table that scrolls sideways',
      description:
        'A column’s `minWidth` is the narrowest it can get, padding included. When the columns do not fit, the table scrolls sideways inside its frame, not the whole page. `sticky: "start"` keeps the name column in view, and `sticky: "end"` keeps the actions column in view. `max-height` makes the table scroll up and down on its own, with the header staying in place.',
      ...live(TableWide, tableWideSource),
    },
    {
      title: 'Resizable columns',
      description:
        '`resizable: true` gives a column a handle on the right edge of its heading. Drag the handle, or reach it with [[tab]] and move it with [[left]] and [[right]]; [[home]] and [[end]] make the column as narrow or as wide as it can be. A column gets no narrower than its `minWidth` and no wider than its `maxWidth` (here Bucket goes from 120 to 320 px). Without them, the limits are 48 px and the width of the table’s frame. `v-model:column-widths` holds the widths by column key, shown under the table; save it with the user’s settings and pass it back to restore them. A width there replaces the column’s `width`, and `{}` restores the widths set by the app (Reset widths). A column without a width, here Size, takes the room the others leave; when the columns are wider than the frame, the table scrolls sideways and its sticky columns stay in place. A column hidden with the column picker keeps its width for when it comes back, and a column moved to a new place (the picker is `draggable` here) keeps its width there.',
      ...live(TableResize, tableResizeSource),
    },
    {
      title: 'Pages',
      description:
        'A long list split into pages, with a `CPagination` in a row under the table and the count on the left. The table only gets one page of rows, so the app filters, sorts and cuts the rows itself, or asks the server for the page. `total` is the number of rows that match. A new search or a new sort goes back to page 1. `manual-sort` leaves the order to the app, which sorts all matching rows before it takes the page out of them. For a list that grows as the user scrolls, see the next example.',
      items: [],
      live: { component: TablePages, source: tablePagesSource },
    },
    {
      title: 'Loading more rows on scroll',
      description:
        '`has-more` tells the table that more rows come after the last one. When the user scrolls near the end, the table emits `load-more`, and `loading-more` shows skeleton rows under the last row while the next page loads. If a page is too short to scroll, the table asks for more on its own. Here the table scrolls inside `max-height`; without it, the page’s scroll is used. When the remaining rows are on the server, sort there too (`manual-sort`).',
      ...live(TableMore, tableMoreSource),
    },
    {
      title: 'Thousands of rows',
      description:
        'In a table with `max-height`, `virtual-scroll` draws only the rows in view and a few beyond each edge: here 10,000 objects scroll smoothly. Every row is assumed to be as tall as the first ones drawn, which depends on the density, so keep each row to one line. Everything else works as in any table: sorting, the sticky header and column, the checkboxes (the header checkbox checks all 10,000 rows, drawn or not), `loading` and the empty state. A screen reader announces how many rows there are and which one it is on. Rows cannot expand (`#expanded`) in such a table. [[tab]] reaches the controls of the drawn rows; to go further, focus the table’s frame and scroll with the arrow keys and [[pagedown]]. The row that holds the focus stays drawn while the table scrolls away from it.',
      ...live(TableVirtual, tableVirtualSource),
    },
  ],
};
