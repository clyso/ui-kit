<script setup lang="ts">
  import { CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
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
