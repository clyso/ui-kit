<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDataTable, CText, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
    { key: 'actions', type: 'actions' },
  ];

  const said = ref('');
</script>

<template>
  <div class="table-actions">
    <CDataTable
      :columns="columns"
      :data="BUCKETS"
      row-key="id"
      aria-label="Buckets"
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
    <CText tag="p">
      {{ said || 'Click a row, or a button in it.' }}
    </CText>
  </div>
</template>

<style scoped>
  .table-actions {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
