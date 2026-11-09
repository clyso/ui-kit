<script setup lang="ts">
  import { ref } from 'vue';
  import { CDataTable, CSegmented, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const density = ref<'compact' | 'cozy' | 'comfortable'>('compact');

  const columns: TableColumn<Bucket>[] = [
    { key: 'updated', label: 'Time', kind: 'number' },
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'By' },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      format: formatSize,
    },
  ];
</script>

<template>
  <div class="table-density">
    <CSegmented
      v-model="density"
      label="Density"
      size="sm"
      :options="[
        { value: 'compact', label: 'Compact' },
        { value: 'cozy', label: 'Cozy' },
        { value: 'comfortable', label: 'Comfortable' },
      ]"
    />
    <CDataTable
      :columns="columns"
      :rows="BUCKETS"
      row-key="id"
      label="Recent changes"
      :density="density"
    />
  </div>
</template>

<style scoped>
  .table-density {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-density > :first-child {
    justify-self: start;
  }
</style>
