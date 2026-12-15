<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CColumnPicker,
    CDataTable,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns = ref<TableColumn<Bucket>[]>([
    {
      key: 'name',
      label: 'Bucket',
      sticky: 'start',
      resizable: true,
      minWidth: 120,
      maxWidth: 320,
    },
    { key: 'cluster', label: 'Cluster', resizable: true, minWidth: 110 },
    { key: 'owner', label: 'Owner', resizable: true, minWidth: 120 },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      minWidth: 100,
      format: formatSize,
    },
    { key: 'actions', type: 'actions', sticky: 'end' },
  ]);

  // Saved with the user's settings and given back, the columns open at
  // these widths; `{}` brings back the app's own.
  const widths = ref<Record<string, number>>({});
</script>

<template>
  <div class="table-resize">
    <div class="table-resize__bar">
      <CButton
        size="sm"
        :disabled="Object.keys(widths).length === 0"
        @click="widths = {}"
      >
        Reset widths
      </CButton>
      <CColumnPicker
        v-model:columns="columns"
        draggable
      />
    </div>

    <CDataTable
      v-model:column-widths="widths"
      :columns="columns"
      :data="BUCKETS"
      row-key="id"
      aria-label="Buckets"
    >
      <template #cell-actions="{ row }">
        <CButton
          variant="ghost"
          size="xs"
          icon="more-vertical"
          :label="`More for ${row.name}`"
        />
      </template>
    </CDataTable>

    <CText
      tag="p"
      mono
      >v-model:column-widths = {{ widths }}</CText
    >
  </div>
</template>

<style scoped>
  .table-resize {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-resize__bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
