import type { Component } from 'vue';
import { CDataTable } from '../../src';
import TableBulk from './live/TableBulk.vue';
import tableBulkSource from './live/TableBulk.vue?raw';
import TableBuckets from './live/TableBuckets.vue';
import tableBucketsSource from './live/TableBuckets.vue?raw';
import TableDensity from './live/TableDensity.vue';
import tableDensitySource from './live/TableDensity.vue?raw';
import TableExpand from './live/TableExpand.vue';
import tableExpandSource from './live/TableExpand.vue?raw';
import TableMore from './live/TableMore.vue';
import tableMoreSource from './live/TableMore.vue?raw';
import TableStates from './live/TableStates.vue';
import tableStatesSource from './live/TableStates.vue?raw';
import TableWide from './live/TableWide.vue';
import tableWideSource from './live/TableWide.vue?raw';
import type { ComponentDemo } from '../types';

export const cDataTableDemo: ComponentDemo = {
  name: 'CDataTable',
  summary:
    'The working table: columns as data, cells and headings with markup in slots named after their column (`#cell-status`, `#head-size`), state through `v-model`. It is generic over the row, so a slot’s `row` is typed. Everything a table can be — loading, empty, nothing matching, failed — happens inside its frame under the header, with the same result block in every table.',
  // Generic over the row, which the demo type cannot carry.
  component: CDataTable as Component,
  playground: false,
  examples: [
    {
      title: 'Columns, slots and sorting',
      description:
        'A column’s `key` is the row field it shows and the name of its slot: `#cell-<key>`. With no slot the cell shows the value, through `format` when given. `kind: "number"` lines digits up in the code font; `align: "right"` only for what is compared by size. A click on a sortable heading goes none → ascending → descending → none; the arrow is always drawn, dim at rest. `clickable` rows emit `row-click`, `row-to` rows open a page (a new tab on a middle or ⌘ click). A click on a control in a row is the control’s, and the whole `kind: "actions"` cell is a dead zone: a click that misses a button does nothing.',
      items: [],
      live: { component: TableBuckets, source: tableBucketsSource },
    },
    {
      title: 'Rows that open, rows that are selected',
      description:
        'An `#expanded` slot gives the table a column of chevrons; `v-model:expanded` holds the open keys, `single` keeps one open. A control of the row’s own opens it too: a cell slot gets `expanded` and `toggleExpanded`, so an Edit button among the actions opens the row (`expand-column="false"` leaves the chevrons out). `selectable` adds checkboxes and `v-model:selected` holds the keys; the header one selects the rows shown, never more. `row-label` names a row for its checkbox and chevron (“Select Photos”); `row-selectable` and `row-expandable` turn single rows off. What to do with the selection lives outside the table.',
      items: [],
      live: { component: TableExpand, source: tableExpandSource },
    },
    {
      title: 'Actions on the selected rows',
      description:
        'There is no selection bar: the actions are plain buttons in the row above the table, those on the selected rows on the left, the list’s own (Add) on the right. They are disabled, not hidden, while nothing is selected, so nothing moves when a row is. Each names how many rows it would touch, counted from `v-model:selected`: Pause skips the offline ones.',
      items: [],
      live: { component: TableBulk, source: tableBulkSource },
    },
    {
      title: 'Loading, empty, nothing matching, failed',
      description:
        'One frame, the header in place. `loading` with no rows yet draws skeleton rows; with rows, they stay and are marked busy. No rows: `#empty` says what is missing and how to add the first; with `filtered` it says nothing matches instead — never the same message. `error` says what failed and offers Retry (`retry`). Each has a default and a slot.',
      items: [],
      live: { component: TableStates, source: tableStatesSource },
    },
    {
      title: 'Narrow: scrolls sideways, the name and the actions stay',
      description:
        'A column’s `minWidth` is the narrowest it gets; past that the table scrolls inside its frame, not the page. `sticky: "start"` keeps the name in view and `sticky: "end"` the actions; a seam shows while something is under them, a fade where no column sticks. `max-height` makes the table scroll on its own with the header in place.',
      items: [],
      live: { component: TableWide, source: tableWideSource },
    },
    {
      title: 'More rows as it scrolls',
      description:
        '`has-more` says more rows wait past the last one: near the end the table emits `load-more`, and `loading-more` puts skeleton rows under the last row while the next page comes. It asks again on its own when a page is too short to scroll. Here the table scrolls inside `max-height`; without it, the page’s scroll does. The table never sorts what it has not read: with more on the server, sort there (`manual-sort`).',
      items: [],
      live: { component: TableMore, source: tableMoreSource },
    },
    {
      title: 'Row height',
      description:
        'A table follows the page’s density. `density` sets its own: `compact` for a log or an audit read in bulk, `comfortable` for a short list. There is no size of the table apart from that: one table, three densities.',
      items: [],
      live: { component: TableDensity, source: tableDensitySource },
    },
  ],
};
