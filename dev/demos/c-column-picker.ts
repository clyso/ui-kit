import type { Component } from 'vue';
import ColumnPickerScene from './live/ColumnPickerScene.vue';
import { CColumnPicker } from '../../src';
import ColumnPickerTable from './live/ColumnPickerTable.vue';
import columnPickerTableSource from './live/ColumnPickerTable.vue?raw';
import type { ComponentDemo } from '../types';

export const cColumnPickerDemo: ComponentDemo = {
  name: 'CColumnPicker',
  summary:
    'The Columns button over a table: a dropdown of toggles, one per column, that shows and hides them. It takes the table’s own columns through `v-model:columns` and flips their `hidden`, so the same array goes to the table. The first column cannot be hidden; Reset brings the table back to how it was.',
  // Generic over the row, which the demo type cannot carry.
  component: CColumnPicker as Component,
  scene: ColumnPickerScene,
  playgroundProps: {
    columns: [
      { key: 'name', label: 'Bucket' },
      { key: 'owner', label: 'Owner' },
      { key: 'city', label: 'City', hidden: true },
      { key: 'objects', label: 'Objects', kind: 'number', align: 'right' },
    ],
  },
  playgroundNames: { columns: 'columns' },
  examples: [
    {
      title: 'Over a table',
      description:
        'On the right of the row above the table, before the page’s own action. The first column, the rows’ name, cannot be hidden: a table of unnamed rows is not a table. A column with no label (the actions) is not listed. Reset, the last item, brings back the columns as the app first set them, `hidden` ones included — columns loaded later count as they arrive; it is off until something changed. To keep the choice, save the keys of the hidden columns and set `hidden` from them before the picker mounts.',
      items: [],
      live: { component: ColumnPickerTable, source: columnPickerTableSource },
    },
  ],
};
