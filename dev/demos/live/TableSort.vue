<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CDataTable,
    CText,
    type TableColumn,
    type TableSort,
  } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const ORDER = ['offline', 'degraded', 'syncing', 'healthy'];

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sortable: true },
    {
      key: 'status',
      label: 'Status',
      // Worst first, not in the alphabet's order.
      sortable: (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status),
    },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      sortable: true,
      format: formatSize,
    },
  ];

  const sort = ref<TableSort | null>({ key: 'sizeGb', order: 'desc' });
</script>

<template>
  <div class="table-sort">
    <CDataTable
      v-model:sort="sort"
      :columns="columns"
      :data="BUCKETS"
      row-key="id"
      aria-label="Buckets"
    />
    <CText
      tag="p"
      mono
    >
      v-model:sort =
      {{ sort ? `{ key: '${sort.key}', order: '${sort.order}' }` : 'null' }}
    </CText>
  </div>
</template>

<style scoped>
  .table-sort {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
