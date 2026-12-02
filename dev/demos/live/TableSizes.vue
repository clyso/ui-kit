<script setup lang="ts">
  import { CDataTable, CText, type TableColumn } from '../../../src';
  import { BUCKETS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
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
      <CText
        tag="p"
        mono
        >density="{{ density }}"</CText
      >
      <CDataTable
        :columns="columns"
        :data="rows"
        row-key="id"
        :aria-label="`Buckets, ${density}`"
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
</style>
