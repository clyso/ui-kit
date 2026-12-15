**Changing the order of columns.** With `draggable` the picker opens a panel
with a checkbox for each column. Each row has a handle to drag it with a
mouse, a finger or a pen, and up and down buttons for the keyboard and touch
screens. Alt with the up or down arrow on a row moves it too, and a screen
reader announces the new place. Bind the table's columns with
`v-model:columns`, as for showing and hiding, and pass the same array to the
table. The picker writes the columns back in the new order, so the table
follows it. The first column, which names the rows, cannot be moved. The
columns that the picker does not list, such as the actions column, keep their
places. Reset also brings back the first order. To keep the order, save the
keys of all the columns in their new order, hidden ones included, and sort
the columns by them before the picker is mounted.

```vue
<script setup lang="ts">
  import { ref } from 'vue';
  import { CColumnPicker, CDataTable, type TableColumn } from '@clyso/ui-kit';

  const columns = ref<TableColumn<Bucket>[]>([
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    { key: 'sizeGb', label: 'Size', type: 'number', align: 'right' },
    { key: 'actions', type: 'actions' },
  ]);
</script>

<template>
  <CColumnPicker
    v-model:columns="columns"
    draggable
  />
  <CDataTable
    :columns="columns"
    :data="buckets"
    row-key="id"
    aria-label="Buckets"
  />
</template>
```
