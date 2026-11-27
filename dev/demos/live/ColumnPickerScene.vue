<script setup lang="ts">
  import { CColumnPicker, CDataTable, type TableColumn } from '../../../src';

  defineOptions({ inheritAttrs: false });

  interface Bucket {
    name: string;
    owner: string;
    city: string;
    objects: number;
  }

  defineProps<{ columns?: TableColumn<Bucket>[] }>();
  const emit = defineEmits<{
    'update:columns': [columns: TableColumn<Bucket>[]];
  }>();

  const rows: Bucket[] = [
    {
      name: 'photos-frankfurt',
      owner: 'Anna Berg',
      city: 'Frankfurt',
      objects: 1204331,
    },
    {
      name: 'backups-stockholm',
      owner: 'Jonas Weber',
      city: 'Stockholm',
      objects: 88412,
    },
  ];
</script>

<template>
  <div class="column-picker-scene">
    <CColumnPicker
      v-bind="$attrs"
      :columns="columns ?? []"
      @update:columns="emit('update:columns', $event)"
    />
    <CDataTable
      :columns="columns ?? []"
      :data="rows"
      row-key="name"
      aria-label="Buckets"
    />
  </div>
</template>

<style scoped>
  .column-picker-scene {
    display: grid;
    gap: var(--space-3);
    justify-items: end;
    width: min(620px, 100%);
  }

  .column-picker-scene > :last-child {
    justify-self: stretch;
  }
</style>
