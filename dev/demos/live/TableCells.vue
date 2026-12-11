<script setup lang="ts">
  import {
    CDataTable,
    CHelpTip,
    CTag,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'cluster', label: 'Cluster' },
    {
      key: 'objects',
      label: 'Objects',
      type: 'number',
      align: 'right',
      sortable: true,
      format: (value) => Number(value).toLocaleString('en'),
    },
  ];
</script>

<template>
  <CDataTable
    class="table-demo-full"
    :columns="columns"
    :data="BUCKETS"
    row-key="id"
    aria-label="Buckets"
  >
    <template #cell-name="{ row }">
      <CText
        tone="strong"
        strong
        >{{ row.name }}</CText
      >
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

    <!-- Beside the label: the heading reads "Cluster · city". -->
    <template #head-cluster>· city</template>

    <!-- A help tip beside a sortable heading's label: pressed on its own,
         and the sort button is still named Objects. -->
    <template #head-objects>
      <CHelpTip content="Counted once a day, at 02:00 UTC." />
    </template>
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
