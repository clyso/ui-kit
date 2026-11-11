<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, type TableColumn, type TableSort } from '../../../src';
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
      kind: 'number',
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
      :rows="BUCKETS"
      row-key="id"
      label="Buckets"
    />
    <p class="table-sort__note">
      v-model:sort =
      {{ sort ? `{ key: '${sort.key}', order: '${sort.order}' }` : 'null' }}
    </p>
  </div>
</template>

<style scoped>
  .table-sort {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-sort__note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
