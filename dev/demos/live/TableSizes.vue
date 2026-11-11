<script setup lang="ts">
  import { CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      format: formatSize,
    },
  ];

  const rows = BUCKETS.slice(0, 3);
  const DENSITIES = ['compact', 'cozy', 'comfortable'] as const;
</script>

<template>
  <div class="table-sizes">
    <section
      v-for="density in DENSITIES"
      :key="density"
      class="table-sizes__one"
    >
      <h4 class="table-sizes__label">density="{{ density }}"</h4>
      <CDataTable
        :columns="columns"
        :rows="rows"
        row-key="id"
        :label="`Buckets, ${density}`"
        :density="density"
      />
    </section>
  </div>
</template>

<style scoped>
  .table-sizes {
    display: grid;
    gap: var(--space-5);
    width: 100%;
  }

  .table-sizes__one {
    display: grid;
    gap: var(--space-2);
  }

  .table-sizes__label {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    font-weight: 400;
    color: var(--fg-2);
  }
</style>
