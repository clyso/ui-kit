<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sortable: true },
    { key: 'cluster', label: 'Cluster' },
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

  const rows = ref<Bucket[]>(BUCKETS.slice(0, 6));
  const loading = ref(false);

  // The rows that are there stay until the new ones come.
  function refresh(): void {
    // Not disabled while it runs: a disabled button drops the keyboard's
    // focus to the page. A press meanwhile does nothing.
    if (loading.value) {
      return;
    }

    loading.value = true;
    setTimeout(() => {
      rows.value = rows.value.map((row) => ({
        ...row,
        sizeGb: Math.round(row.sizeGb * (1 + Math.random() * 0.05) * 10) / 10,
      }));
      loading.value = false;
    }, 1500);
  }
</script>

<template>
  <div class="table-refresh">
    <CButton
      size="sm"
      icon="refresh"
      @click="refresh"
      >Refresh</CButton
    >
    <CDataTable
      :columns="columns"
      :rows="rows"
      row-key="id"
      aria-label="Buckets"
      :loading="loading"
      loading-label="Refreshing buckets"
    />
  </div>
</template>

<style scoped>
  .table-refresh {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  .table-refresh > :last-child {
    width: 100%;
  }
</style>
