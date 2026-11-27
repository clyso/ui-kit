<script setup lang="ts">
  import { CDataTable, CEllipsis, type TableColumn } from '../../../src';

  interface Policy {
    id: string;
    name: string;
    description: string;
  }

  const ROWS: Policy[] = [
    {
      id: 'p-1',
      name: 'read-only-analytics',
      description:
        'Lists and reads every bucket of the analytics team; writes nothing.',
    },
    {
      id: 'p-2',
      name: 'backup-writer',
      description: 'Writes the nightly backups.',
    },
    {
      id: 'p-3',
      name: 'replication-eu-central-to-stockholm-archive',
      description:
        'Copies new objects from Frankfurt to Stockholm, keeping their versions and their tags.',
    },
  ];

  const columns: TableColumn<Policy>[] = [
    { key: 'name', label: 'Policy' },
    { key: 'description', label: 'Description' },
  ];
</script>

<template>
  <CDataTable
    class="ellipsis-table"
    :columns="columns"
    :data="ROWS"
    row-key="id"
    aria-label="Policies"
  >
    <template #cell-name="{ row }">
      <CEllipsis class="ellipsis-table__name">{{ row.name }}</CEllipsis>
    </template>
    <template #cell-description="{ row }">
      <CEllipsis class="ellipsis-table__description">{{
        row.description
      }}</CEllipsis>
    </template>
  </CDataTable>
</template>

<style scoped>
  .ellipsis-table {
    width: 100%;
  }

  /* A table gives a column the width of its longest line: the cut needs a
     width of its own. */
  .ellipsis-table__name {
    max-width: 180px;
  }

  .ellipsis-table__description {
    max-width: 280px;
  }
</style>
