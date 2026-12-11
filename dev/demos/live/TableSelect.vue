<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, CText, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
  ];

  const selected = ref<(string | number)[]>(['b-1a9c22']);
</script>

<template>
  <div class="table-select">
    <CDataTable
      v-model:checked-row-keys="selected"
      :columns="columns"
      :data="BUCKETS"
      row-key="id"
      :row-label="(row) => row.name"
      :row-checkable="(row) => row.status !== 'offline'"
      aria-label="Buckets"
      checkable
    />
    <CText
      tag="p"
      mono
      >v-model:checked-row-keys = {{ selected }}</CText
    >
  </div>
</template>

<style scoped>
  .table-select {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
