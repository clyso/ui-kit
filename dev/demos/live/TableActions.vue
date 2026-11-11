<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDataTable, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
    { key: 'actions', kind: 'actions' },
  ];

  const said = ref('');
</script>

<template>
  <div class="table-actions">
    <CDataTable
      :columns="columns"
      :rows="BUCKETS"
      row-key="id"
      label="Buckets"
      clickable
      @row-click="(row) => (said = `Opened ${row.name}`)"
    >
      <template #cell-actions="{ row }">
        <CButton
          variant="ghost"
          size="xs"
          icon="edit"
          :label="`Edit ${row.name}`"
          @click="said = `Editing ${row.name}`"
        />
        <CButton
          variant="ghost"
          size="xs"
          icon="trash"
          :label="`Delete ${row.name}`"
          @click="said = `Delete ${row.name}?`"
        />
      </template>
    </CDataTable>
    <p class="table-actions__note">
      {{ said || 'Click a row, or a button in it.' }}
    </p>
  </div>
</template>

<style scoped>
  .table-actions {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-actions__note {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
