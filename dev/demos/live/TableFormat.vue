<script setup lang="ts">
  import { CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', width: 160 },
    { key: 'id', label: 'ID', kind: 'id' },
    {
      key: 'objects',
      label: 'Objects',
      kind: 'number',
      align: 'right',
      format: (value) => Number(value).toLocaleString('en'),
    },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      format: formatSize,
    },
    {
      key: 'versioning',
      label: 'Versioning',
      format: (value) => (value ? 'On' : 'Off'),
    },
  ];
</script>

<template>
  <CDataTable
    class="table-demo-full"
    :columns="columns"
    :rows="BUCKETS"
    row-key="id"
    aria-label="Buckets"
  />
</template>

<style scoped>
  .table-demo-full {
    width: 100%;
  }
</style>
