<script setup lang="ts">
  import { CDataTable, CKbd, type TableColumn } from '../../../src';

  interface Shortcut {
    keys: string;
    what: string;
  }

  const shortcuts: Shortcut[] = [
    { keys: 'mod+k', what: 'Search' },
    { keys: 'mod+shift+p', what: 'Command palette' },
    { keys: 'alt+up', what: 'Move row up' },
    { keys: 'mod+backspace', what: 'Delete the row' },
  ];

  const columns: TableColumn<Shortcut>[] = [
    { key: 'what', label: 'Action' },
    { key: 'mac', label: 'Mac' },
    { key: 'other', label: 'Windows, Linux' },
  ];
</script>

<template>
  <CDataTable
    :columns="columns"
    :rows="shortcuts"
    row-key="keys"
    aria-label="Shortcuts on each platform"
    density="compact"
  >
    <template #cell-mac="{ row }">
      <CKbd
        :keys="row.keys"
        platform="mac"
      />
    </template>
    <template #cell-other="{ row }">
      <CKbd
        :keys="row.keys"
        platform="other"
      />
    </template>
  </CDataTable>
</template>
