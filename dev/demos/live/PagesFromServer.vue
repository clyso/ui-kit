<script setup lang="ts">
  import { ref, watch } from 'vue';
  import {
    CDataTable,
    CPagination,
    CText,
    type TableColumn,
  } from '../../../src';

  // The rows live on the server. Choosing another page or page size asks the
  // server again. Until the new rows arrive, the current ones stay on screen,
  // dimmed.
  interface Entry {
    id: number;
    at: string;
    action: string;
    who: string;
  }

  const TOTAL = 12_480;
  const ACTIONS = [
    'Create bucket',
    'Delete object',
    'Put policy',
    'Rotate key',
  ];
  const WHO = ['anna', 'ben', 'flux-cd', 'grace', 'lena'];

  // Pretends to be the server: returns the rows of one page after a delay.
  function fetchPage(page: number, size: number): Promise<Entry[]> {
    const first = (page - 1) * size;

    return new Promise((resolve) =>
      setTimeout(
        () =>
          resolve(
            Array.from({ length: Math.min(size, TOTAL - first) }, (_, i) => {
              const id = first + i + 1;

              return {
                id,
                at: `2026-11-23 ${String(23 - (id % 24)).padStart(2, '0')}:${String(id % 60).padStart(2, '0')}`,
                action: ACTIONS[id % ACTIONS.length] ?? '',
                who: WHO[id % WHO.length] ?? '',
              };
            }),
          ),
        700,
      ),
    );
  }

  const page = ref(1);
  const pageSize = ref(10);
  const rows = ref<Entry[]>([]);
  const loading = ref(false);

  watch(
    [page, pageSize],
    async () => {
      loading.value = true;
      rows.value = await fetchPage(page.value, pageSize.value);
      loading.value = false;
    },
    { immediate: true },
  );

  const columns: TableColumn<Entry>[] = [
    { key: 'id', label: '#', type: 'id', width: '5rem' },
    { key: 'at', label: 'When' },
    { key: 'action', label: 'Action' },
    { key: 'who', label: 'Who' },
  ];
</script>

<template>
  <div class="pages-server">
    <CDataTable
      :columns="columns"
      :data="rows"
      row-key="id"
      aria-label="Audit log"
      density="compact"
      :loading="loading"
      loading-label="Loading the page"
    />
    <div class="pages-server__foot">
      <CText
        class="pages-server__total"
        size="xs"
        tone="muted"
      >
        {{ TOTAL.toLocaleString('en') }} entries
      </CText>
      <CPagination
        v-model:page="page"
        v-model:page-size="pageSize"
        :total="TOTAL"
        :page-sizes="[10, 25, 50]"
        aria-label="Audit log pages"
      />
    </div>
  </div>
</template>

<style scoped>
  .pages-server {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .pages-server__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
  }

  .pages-server__total {
    font-variant-numeric: tabular-nums;
  }
</style>
