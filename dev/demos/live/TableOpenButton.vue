<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDataTable, CInput, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    { key: 'actions', type: 'actions' },
  ];

  const expanded = ref<(string | number)[]>([]);
</script>

<template>
  <CDataTable
    class="table-demo-full"
    v-model:expanded-row-keys="expanded"
    :columns="columns"
    :data="BUCKETS"
    row-key="id"
    aria-label="Buckets"
    :expand-column="false"
    single
  >
    <template #cell-actions="{ row, expanded: open, toggleExpanded }">
      <CButton
        variant="ghost"
        size="xs"
        icon="edit"
        :label="`${open ? 'Close' : 'Edit'} ${row.name}`"
        :aria-expanded="open"
        @click="toggleExpanded"
      />
    </template>

    <template #expanded="{ row, collapse }">
      <div class="table-open-button">
        <CInput
          :model-value="row.owner"
          aria-label="Owner"
          size="sm"
        />
        <CButton
          size="sm"
          @click="collapse"
          >Done</CButton
        >
      </div>
    </template>
  </CDataTable>
</template>

<style scoped>
  .table-demo-full {
    width: 100%;
  }

  .table-open-button {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    max-width: 360px;
  }
</style>
