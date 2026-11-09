<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDataTable,
    CTag,
    type TableColumn,
    type TableSort,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'cluster', label: 'Cluster', sortable: true },
    {
      key: 'objects',
      label: 'Objects',
      kind: 'number',
      align: 'right',
      sortable: true,
      format: (value) => Number(value).toLocaleString('en'),
    },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      sortable: true,
      format: formatSize,
    },
    { key: 'actions', kind: 'actions' },
  ];

  const sort = ref<TableSort | null>({ key: 'name', order: 'asc' });
  const opened = ref('');
</script>

<template>
  <div class="table-demo">
    <CDataTable
      v-model:sort="sort"
      :columns="columns"
      :rows="BUCKETS"
      row-key="id"
      label="Buckets"
      clickable
      @row-click="(row) => (opened = `Opened ${row.name}`)"
    >
      <template #cell-name="{ row }">
        <b>{{ row.name }}</b>
      </template>
      <template #cell-status="{ row }">
        <CTag
          :type="STATUS_TAGS[row.status].type"
          dot
          >{{ STATUS_TAGS[row.status].label }}</CTag
        >
      </template>
      <template #cell-actions="{ row }">
        <CButton
          variant="ghost"
          size="xs"
          icon="edit"
          :label="`Edit ${row.name}`"
          @click="opened = `Editing ${row.name}`"
        />
        <CButton
          variant="ghost"
          size="xs"
          icon="trash"
          :label="`Delete ${row.name}`"
          @click="opened = `Delete ${row.name}?`"
        />
      </template>
    </CDataTable>
    <p class="table-demo__note">
      {{ opened || 'Click a row, or a button in it.' }}
    </p>
  </div>
</template>

<style scoped>
  .table-demo {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-demo__note {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
