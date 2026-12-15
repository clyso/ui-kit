<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CColumnPicker,
    CDataTable,
    CStack,
    CTag,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  const columns = ref<TableColumn<Bucket>[]>([
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    { key: 'city', label: 'City', hidden: true },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      format: formatSize,
    },
    { key: 'actions', type: 'actions' },
  ]);

  // What to save with the user's settings: the order, and what is hidden.
  const order = computed(() => columns.value.map((column) => column.key));
</script>

<template>
  <CStack
    class="column-picker-order"
    gap="3"
    align="stretch"
  >
    <CStack
      direction="horizontal"
      justify="end"
    >
      <CColumnPicker
        v-model:columns="columns"
        draggable
      />
    </CStack>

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

    <CText
      tag="p"
      mono
      >order = {{ order.join(', ') }}</CText
    >
  </CStack>
</template>

<style scoped>
  .column-picker-order {
    width: 100%;
  }
</style>
