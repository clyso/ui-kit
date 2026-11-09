<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CDataTable, CPagination, type TableColumn } from '../../../src';

  interface Person {
    id: number;
    name: string;
    city: string;
    buckets: number;
  }

  const FIRST = ['Anna', 'Ben', 'Chloé', 'Daniel', 'Elena', 'Farid', 'Grace'];
  const LAST = ['Schmidt', 'Carter', 'Martin', 'Okafor', 'Rossi', 'Kim'];
  const CITIES = ['Berlin', 'Lisbon', 'Oslo', 'Vienna', 'Madrid', 'Prague'];

  // 1,284 S3 users of a cluster.
  const USERS: Person[] = Array.from({ length: 1284 }, (_, id) => ({
    id,
    name: `${FIRST[id % FIRST.length]} ${LAST[(id * 5) % LAST.length]}`,
    city: CITIES[(id * 7) % CITIES.length] ?? '',
    buckets: (id * 37) % 90,
  }));

  const page = ref(1);
  const pageSize = ref(10);

  const shown = computed(() =>
    USERS.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
  );

  const columns: TableColumn<Person>[] = [
    { key: 'id', label: 'ID', kind: 'id', width: '5rem' },
    { key: 'name', label: 'User' },
    { key: 'city', label: 'City' },
    { key: 'buckets', label: 'Buckets', kind: 'number', align: 'right' },
  ];
</script>

<template>
  <div class="table-pages">
    <CDataTable
      :columns="columns"
      :rows="shown"
      row-key="id"
      label="S3 users"
      density="compact"
    />

    <div class="table-pages__foot">
      <span class="table-pages__total"
        >{{ USERS.length.toLocaleString('en') }} users</span
      >
      <CPagination
        v-model:page="page"
        v-model:page-size="pageSize"
        :total="USERS.length"
        :page-sizes="[10, 25, 50, 100]"
        label="S3 users pages"
      />
    </div>
  </div>
</template>

<style scoped>
  .table-pages {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-pages__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
  }

  .table-pages__total {
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    color: var(--fg-3);
  }
</style>
