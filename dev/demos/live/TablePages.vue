<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import {
    CDataTable,
    CInput,
    CPagination,
    CText,
    type TableColumn,
    type TableSort,
  } from '../../../src';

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

  const search = ref('');
  const sort = ref<TableSort | null>(null);
  const page = ref(1);
  const pageSize = ref(10);

  // The rows that match: the count and the pages are of these.
  const matched = computed(() => {
    const text = search.value.trim().toLowerCase();

    return USERS.filter(
      (user) =>
        user.name.toLowerCase().includes(text) ||
        user.city.toLowerCase().includes(text),
    );
  });

  // Sorted before they are cut into pages: the table holds one page, so
  // the order is the app's (`manual-sort`).
  const collator = new Intl.Collator('en', { numeric: true });
  const sorted = computed(() => {
    const by = sort.value;

    if (!by) {
      return matched.value;
    }

    const key = by.key as keyof Person;
    const direction = by.order === 'asc' ? 1 : -1;

    return [...matched.value].sort(
      (a, b) => collator.compare(String(a[key]), String(b[key])) * direction,
    );
  });

  const shown = computed(() =>
    sorted.value.slice(
      (page.value - 1) * pageSize.value,
      page.value * pageSize.value,
    ),
  );

  // A new search or sort starts at the first page.
  watch([search, sort], () => {
    page.value = 1;
  });

  const columns: TableColumn<Person>[] = [
    { key: 'id', label: 'ID', type: 'id', width: '5rem' },
    { key: 'name', label: 'User', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    {
      key: 'buckets',
      label: 'Buckets',
      type: 'number',
      align: 'right',
      sortable: true,
    },
  ];
</script>

<template>
  <div class="table-pages">
    <CInput
      v-model="search"
      class="table-pages__search"
      type="search"
      size="sm"
      placeholder="Search users"
      aria-label="Search users"
      clearable
    />

    <CDataTable
      v-model:sort="sort"
      :columns="columns"
      :data="shown"
      row-key="id"
      aria-label="S3 users"
      density="compact"
      manual-sort
      :filtered="!!search"
    />

    <div class="table-pages__foot">
      <CText
        size="xs"
        tone="muted"
        >{{ matched.length.toLocaleString('en') }} users</CText
      >
      <CPagination
        v-model:page="page"
        v-model:page-size="pageSize"
        :total="matched.length"
        :page-sizes="[10, 25, 50, 100]"
        aria-label="S3 users pages"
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

  .table-pages__search {
    justify-self: start;
  }

  .table-pages__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
  }
</style>
