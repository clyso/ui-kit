<script setup lang="ts">
  import { CDataTable, CTag, type TableColumn } from '../../../src';
  import { BUCKETS, STATUS_TAGS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'cluster', label: 'Cluster' },
  ];
</script>

<template>
  <CDataTable
    class="table-demo-full"
    :columns="columns"
    :rows="BUCKETS"
    row-key="id"
    aria-label="Buckets"
  >
    <template #cell-name="{ row }">
      <b>{{ row.name }}</b>
    </template>

    <template #cell-status="{ row }">
      <CTag
        :color="STATUS_TAGS[row.status].color"
        dot
        >{{ STATUS_TAGS[row.status].label }}</CTag
      >
    </template>

    <template #cell-cluster="{ row }">
      {{ row.cluster }}
      <span class="table-cells__city">{{ row.city }}</span>
    </template>

    <template #head-cluster> Cluster · city </template>
  </CDataTable>
</template>

<style scoped>
  .table-demo-full {
    width: 100%;
  }

  .table-cells__city {
    margin-left: var(--space-1);
    color: var(--fg-3);
  }
</style>
