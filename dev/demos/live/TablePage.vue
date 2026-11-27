<script setup lang="ts">
  import { CButton, CDataTable, CResult, type TableColumn } from '../../../src';
  import type { Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
  ];
</script>

<template>
  <CDataTable
    class="table-page"
    :columns="columns"
    :data="[]"
    row-key="id"
    aria-label="Buckets"
    result-size="lg"
  >
    <template #empty="{ size }">
      <CResult
        :size="size"
        illustration="empty"
        title="No buckets yet"
        description="A bucket holds the files of one app or team. Add the first one to start storing."
      >
        <template #actions>
          <CButton
            variant="solid"
            icon="add"
            >Add bucket</CButton
          >
        </template>
      </CResult>
    </template>
  </CDataTable>
</template>

<style scoped>
  .table-page {
    width: 100%;
  }
</style>
