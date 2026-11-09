<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { CDataTable, type TableColumn } from '../../../src';

  interface Change {
    id: number;
    time: string;
    who: string;
    what: string;
    bucket: string;
  }

  const PEOPLE = [
    'Anna Schmidt',
    'Ben Carter',
    'Chloé Martin',
    'Daniel Okafor',
  ];
  const ACTIONS = [
    'Turned versioning on',
    'Changed the quota to 500 GB',
    'Added a lifecycle rule',
    'Gave read access to Finance',
    'Moved to the cold tier',
  ];
  const BUCKETS = ['Photos', 'Invoices', 'Backups', 'Contracts', 'Videos'];
  const TOTAL = 120;
  const PAGE = 25;

  // A server that answers a page of the log at a time, newest first.
  function readPage(offset: number): Promise<Change[]> {
    return new Promise((resolve) =>
      setTimeout(() => {
        const page = Array.from(
          { length: Math.min(PAGE, TOTAL - offset) },
          (_, step) => {
            const id = offset + step;
            const minutes = id * 17;
            const date = new Date(Date.UTC(2026, 10, 9, 18, 0) - minutes * 6e4);

            return {
              id,
              time: date.toISOString().slice(0, 16).replace('T', ' '),
              who: PEOPLE[id % PEOPLE.length] ?? '',
              what: ACTIONS[(id * 3) % ACTIONS.length] ?? '',
              bucket: BUCKETS[(id * 7) % BUCKETS.length] ?? '',
            };
          },
        );

        resolve(page);
      }, 700),
    );
  }

  const rows = ref<Change[]>([]);
  const loading = ref(true);
  const loadingMore = ref(false);
  const hasMore = ref(true);

  async function loadMore(): Promise<void> {
    loadingMore.value = true;

    const page = await readPage(rows.value.length);

    rows.value = [...rows.value, ...page];
    hasMore.value = rows.value.length < TOTAL;
    loadingMore.value = false;
  }

  onMounted(async () => {
    rows.value = await readPage(0);
    loading.value = false;
  });

  const columns: TableColumn<Change>[] = [
    { key: 'time', label: 'Time', kind: 'number', width: '10.5rem' },
    { key: 'who', label: 'By', minWidth: '8rem' },
    { key: 'what', label: 'Change', minWidth: '14rem' },
    { key: 'bucket', label: 'Bucket', minWidth: '6rem' },
  ];
</script>

<template>
  <div class="table-more">
    <CDataTable
      :columns="columns"
      :rows="rows"
      row-key="id"
      label="Recent changes"
      density="compact"
      :max-height="360"
      :loading="loading"
      :has-more="hasMore"
      :loading-more="loadingMore"
      @load-more="loadMore"
    />
    <p class="table-more__count">{{ rows.length }} of {{ TOTAL }} read</p>
  </div>
</template>

<style scoped>
  .table-more {
    display: grid;
    gap: var(--space-2);
    width: 100%;
  }

  .table-more__count {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
