<script setup lang="ts">
  import {
    CBooleanIndicator,
    CDataTable,
    type TableColumn,
  } from '../../../src';

  interface Bucket {
    id: string;
    name: string;
    versioning: boolean;
    locked: boolean | null;
  }

  // `null`: the cluster did not answer, so the lock is not known.
  const ROWS: Bucket[] = [
    { id: 'b-1', name: 'Photos', versioning: true, locked: false },
    { id: 'b-2', name: 'Invoices', versioning: true, locked: true },
    { id: 'b-3', name: 'Scratch', versioning: false, locked: null },
  ];

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'versioning', label: 'Versioning' },
    { key: 'locked', label: 'Object lock' },
  ];
</script>

<template>
  <CDataTable
    class="boolean-settings"
    :columns="columns"
    :data="ROWS"
    row-key="id"
    aria-label="Buckets"
  >
    <template #cell-versioning="{ row }">
      <CBooleanIndicator
        :value="row.versioning"
        :labels="{ yes: 'On', no: 'Off' }"
        size="sm"
      />
    </template>
    <template #cell-locked="{ row }">
      <CBooleanIndicator
        :value="row.locked"
        size="sm"
      />
    </template>
  </CDataTable>
</template>

<style scoped>
  .boolean-settings {
    width: 100%;
  }
</style>
