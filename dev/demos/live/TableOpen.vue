<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
  ];

  const expanded = ref<(string | number)[]>(['b-7d4f01']);
</script>

<template>
  <CDataTable
    class="table-demo-full"
    v-model:expanded-row-keys="expanded"
    :columns="columns"
    :data="BUCKETS"
    row-key="id"
    :row-label="(row) => row.name"
    :row-expandable="(row) => row.status !== 'offline'"
    aria-label="Buckets"
  >
    <template #expanded="{ row }">
      {{ row.objects.toLocaleString('en') }} objects, versioning
      {{ row.versioning ? 'on' : 'off' }}, last changed {{ row.updated }}.
    </template>
  </CDataTable>
</template>

<style scoped>
  .table-demo-full {
    width: 100%;
  }
</style>
