import type { Component } from 'vue';
import ColumnPickerScene from './live/ColumnPickerScene.vue';
import { CColumnPicker } from '../../src';
import ColumnPickerTable from './live/ColumnPickerTable.vue';
import columnPickerTableSource from './live/ColumnPickerTable.vue?raw';
import ColumnPickerSizes from './live/ColumnPickerSizes.vue';
import columnPickerSizesSource from './live/ColumnPickerSizes.vue?raw';
import type { ComponentDemo } from '../types';

export const cColumnPickerDemo: ComponentDemo = {
  name: 'CColumnPicker',
  summary:
    'The Columns button over a table: a dropdown of toggles, one per column, that shows and hides them. Bind the table’s own columns with `v-model:columns` and pass the same array to the table: the picker sets their `hidden`. The first column cannot be hidden; Reset brings the table back to how it was.',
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
        'Put it on the right of the row above the table, before the page’s own action. The first column, the rows’ name, cannot be hidden. A column with no `label` (the actions) is not listed. Reset, the last item, brings back the columns as the app first set them, `hidden` ones included; it is off until something changed. To keep the choice, save the keys of the hidden columns and set `hidden` from them before the picker mounts.',
      items: [],
      live: { component: ColumnPickerTable, source: columnPickerTableSource },
    },
    {
      title: 'Sizes',
      description:
        '`size` takes the filters’ sizes. `sm`, the default, sits beside the `sm` filters of a toolbar. Beside filters left at `md`, which follows the density, give it `size="md"` so the row lines up; `lg` and `touch` likewise, as the last two rows show.',
      items: [],
      live: { component: ColumnPickerSizes, source: columnPickerSizesSource },
    },
  ],
};
