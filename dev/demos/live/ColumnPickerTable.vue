<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CColumnPicker,
    CDataTable,
    CTag,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  // Some columns start hidden; Reset brings this set back.
  const columns = ref<TableColumn<Bucket>[]>([
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    { key: 'city', label: 'City', hidden: true },
    {
      key: 'objects',
      label: 'Objects',
      type: 'number',
      align: 'right',
      hidden: true,
      format: (value) => Number(value).toLocaleString('en'),
    },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      format: formatSize,
    },
    { key: 'actions', type: 'actions' },
  ]);
</script>

<template>
  <div class="column-picker-table">
    <div class="column-picker-table__bar">
      <CColumnPicker v-model:columns="columns" />
      <CButton
        size="sm"
        variant="solid"
        icon="plus"
      >
        Add bucket
      </CButton>
    </div>

    <CDataTable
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
      <template #cell-actions="{ row }">
        <CButton
          variant="ghost"
          size="xs"
          icon="edit"
          :label="`Edit ${row.name}`"
        />
      </template>
    </CDataTable>
  </div>
</template>

<style scoped>
  .column-picker-table {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .column-picker-table__bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
