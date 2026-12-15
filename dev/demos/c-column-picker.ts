import type { Component } from 'vue';
import ColumnPickerScene from './live/ColumnPickerScene.vue';
import { CColumnPicker } from '../../src';
import ColumnPickerTable from './live/ColumnPickerTable.vue';
import columnPickerTableSource from './live/ColumnPickerTable.vue?raw';
import ColumnPickerOrder from './live/ColumnPickerOrder.vue';
import columnPickerOrderSource from './live/ColumnPickerOrder.vue?raw';
import ColumnPickerSizes from './live/ColumnPickerSizes.vue';
import columnPickerSizesSource from './live/ColumnPickerSizes.vue?raw';
import type { ComponentDemo } from '../types';

export const cColumnPickerDemo: ComponentDemo = {
  name: 'CColumnPicker',
  summary:
    'A column picker lets the user choose which columns of a table to show. It is a Columns button that opens a list of the table’s columns, and each click in the list shows or hides one column. Put it above a `CDataTable`, at the right end of the row with the filters. Bind the table’s columns with `v-model:columns` and pass the same array to the table: the picker sets each column’s `hidden`. The first column, which names the rows, cannot be hidden, and Reset brings back the columns as the app first set them. With `draggable` the user can also change the order of the columns.',
  // Generic over the row, which the demo type cannot carry.
  component: CColumnPicker as Component,
  scene: ColumnPickerScene,
  playgroundProps: {
    columns: [
      { key: 'name', label: 'Bucket' },
      { key: 'owner', label: 'Owner' },
      { key: 'city', label: 'City', hidden: true },
      { key: 'objects', label: 'Objects', type: 'number', align: 'right' },
    ],
  },
  playgroundNames: { columns: 'columns' },
  examples: [
    {
      title: 'Over a table',
      description:
        'Put the picker at the right end of the row above the table, before the page’s main button. The first column holds the names of the rows, so it cannot be hidden. A column without a `label`, such as the actions column, is not listed. Reset, the last item, brings back the columns as the app first set them, including the ones that started hidden; it is disabled until the user changes something. To keep the user’s choice, save the keys of the hidden columns, and set `hidden` from them before the picker is mounted.',
      items: [],
      live: { component: ColumnPickerTable, source: columnPickerTableSource },
    },
    {
      title: 'Changing the order of columns',
      description:
        'With `draggable` the picker opens a panel with a checkbox for each column. To move a column, drag its row by the handle on the left, with a mouse, a finger or a pen. A line shows where the row will go, and [[esc]] during the drag cancels it. The arrow buttons at the end of a row move it one place up or down, which suits the keyboard and phones; [[alt+up]] and [[alt+down]] on a row do the same, and a screen reader announces the new place. The new order comes back through `v-model:columns`, so the table shows the columns in that order. The first column, which names the rows, cannot be moved, and the actions column, which is not listed, keeps its place. Reset also brings back the first order. To keep the order, save the keys of all the columns in their new order, hidden ones included, as the line under the table shows them. Then sort the columns by these keys before the picker is mounted.',
      items: [],
      live: { component: ColumnPickerOrder, source: columnPickerOrderSource },
    },
    {
      title: 'Sizes',
      description:
        '`size` takes the same values as the filters, so give the picker the size of the filters beside it. The default, `sm`, matches `sm` filters in a toolbar. Next to filters with the default `md` size, which changes with the density, set `size="md"` so that the row lines up. Do the same with `lg` and `touch`, as the last two rows show.',
      items: [],
      live: { component: ColumnPickerSizes, source: columnPickerSizesSource },
    },
  ],
};
