<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, type TableColumn } from '../../../src';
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
      v-model:selected="selected"
      :columns="columns"
      :rows="BUCKETS"
      row-key="id"
      :row-label="(row) => row.name"
      :row-selectable="(row) => row.status !== 'offline'"
      label="Buckets"
      selectable
    />
    <p class="table-select__note">v-model:selected = {{ selected }}</p>
  </div>
</template>

<style scoped>
  .table-select {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-select__note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
