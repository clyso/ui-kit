<script setup lang="ts">
  import { CButton, CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sticky: 'start', minWidth: 120 },
    { key: 'id', label: 'ID', kind: 'id', minWidth: 110 },
    { key: 'cluster', label: 'Cluster', minWidth: 120 },
    { key: 'city', label: 'City', minWidth: 120 },
    { key: 'owner', label: 'Owner', minWidth: 140 },
    {
      key: 'objects',
      label: 'Objects',
      kind: 'number',
      align: 'right',
      minWidth: 110,
      format: (value) => Number(value).toLocaleString('en'),
    },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      minWidth: 100,
      format: formatSize,
    },
    { key: 'updated', label: 'Updated', kind: 'number', minWidth: 150 },
    { key: 'actions', kind: 'actions', sticky: 'end' },
  ];
</script>

<template>
  <CDataTable
    class="table-wide"
    :columns="columns"
    :rows="BUCKETS"
    row-key="id"
    aria-label="Buckets"
    :max-height="240"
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
</template>

<style scoped>
  .table-wide {
    width: min(560px, 100%);
  }
</style>
