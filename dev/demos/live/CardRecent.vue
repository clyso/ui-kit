<script setup lang="ts">
  import {
    CButton,
    CCard,
    CDataTable,
    CTag,
    type TableColumn,
  } from '../../../src';

  interface Task {
    name: string;
    cluster: string;
    took: string;
    done: boolean;
  }

  const TASKS: Task[] = [
    {
      name: 'Upgrade to Ceph 18.2.7',
      cluster: 'Production',
      took: '4m 12s',
      done: true,
    },
    {
      name: 'Rebuild the bucket index',
      cluster: 'Backup',
      took: '0m 48s',
      done: false,
    },
    { name: 'Weekly scrub', cluster: 'Analytics', took: '12m 03s', done: true },
  ];

  const columns: TableColumn<Task>[] = [
    { key: 'name', label: 'Task' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'took', label: 'Took', type: 'number' },
    { key: 'done', label: 'State' },
  ];
</script>

<template>
  <CCard
    class="card-recent"
    title="Recent tasks"
    meta="last 24 h"
  >
    <template #extra>
      <CButton
        variant="ghost"
        size="xs"
        >View all</CButton
      >
    </template>

    <CDataTable
      :columns="columns"
      :data="TASKS"
      row-key="name"
      aria-label="Recent tasks"
      density="compact"
    >
      <template #cell-done="{ row }">
        <CTag
          :color="row.done ? 'success' : 'error'"
          dot
          >{{ row.done ? 'Done' : 'Failed' }}</CTag
        >
      </template>
    </CDataTable>
  </CCard>
</template>

<style scoped>
  .card-recent {
    width: 100%;
  }
</style>
