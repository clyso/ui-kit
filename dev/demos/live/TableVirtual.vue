<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, CText, type TableColumn } from '../../../src';
  import { formatSize } from '../table-data';

  interface StoredObject {
    key: string;
    name: string;
    bucket: string;
    modified: string;
    sizeGb: number;
  }

  const BUCKETS = ['photos', 'invoices', 'backups', 'logs', 'videos'];
  const two = (value: number) => String(value).padStart(2, '0');

  // Ten thousand objects, made up the same way on every load.
  const objects: StoredObject[] = Array.from({ length: 10_000 }, (_, i) => ({
    key: `obj-${i}`,
    name: `part-${String(i + 1).padStart(5, '0')}.parquet`,
    bucket: BUCKETS[i % BUCKETS.length]!,
    modified: `2026-11-${two((i % 28) + 1)} ${two(i % 24)}:${two((i * 7) % 60)}`,
    sizeGb: ((i * 7919) % 50_000) / 100,
  }));

  const columns: TableColumn<StoredObject>[] = [
    {
      key: 'name',
      label: 'Object',
      sortable: true,
      sticky: 'start',
      minWidth: 170,
    },
    { key: 'bucket', label: 'Bucket', sortable: true, minWidth: 110 },
    { key: 'modified', label: 'Modified', sortable: true, minWidth: 150 },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      sortable: true,
      format: formatSize,
      minWidth: 100,
    },
  ];

  const checked = ref<(string | number)[]>([]);
</script>

<template>
  <div class="table-virtual">
    <CDataTable
      v-model:checked-row-keys="checked"
      :columns="columns"
      :data="objects"
      row-key="key"
      :row-label="(row) => row.name"
      aria-label="Objects"
      max-height="420px"
      checkable
      virtual-scroll
    />
    <CText tag="p">
      {{ objects.length.toLocaleString('en') }} rows,
      {{ checked.length.toLocaleString('en') }} checked
    </CText>
  </div>
</template>

<style scoped>
  .table-virtual {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
