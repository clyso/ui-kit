<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CDataTable,
    CResult,
    CSegmented,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  type Shown = 'rows' | 'loading' | 'empty' | 'filtered' | 'error';

  const shown = ref<Shown>('loading');

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      format: formatSize,
    },
  ];

  const rows = computed(() =>
    shown.value === 'rows' ? BUCKETS.slice(0, 3) : [],
  );
</script>

<template>
  <div class="table-states">
    <CSegmented
      v-model="shown"
      aria-label="State"
      size="sm"
      :options="[
        { value: 'rows', label: 'Rows' },
        { value: 'loading', label: 'Loading' },
        { value: 'empty', label: 'Empty' },
        { value: 'filtered', label: 'No results' },
        { value: 'error', label: 'Error' },
      ]"
    />

    <CDataTable
      :columns="columns"
      :rows="rows"
      row-key="id"
      aria-label="Buckets"
      :loading="shown === 'loading'"
      :filtered="shown === 'filtered'"
      :error="shown === 'error' ? 'Production did not answer in 30 s.' : false"
      @retry="shown = 'loading'"
    >
      <template #empty="{ size }">
        <CResult
          :size="size"
          icon="buckets"
          title="No buckets yet"
          description="A bucket holds the files of one app or team."
        >
          <template #actions>
            <CButton
              :size="size === 'sm' ? 'sm' : 'md'"
              variant="solid"
              icon="add"
              >Add bucket</CButton
            >
          </template>
        </CResult>
      </template>
    </CDataTable>
  </div>
</template>

<style scoped>
  .table-states {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-states > :first-child {
    justify-self: start;
    max-width: 100%;
    overflow-x: auto;
  }
</style>
