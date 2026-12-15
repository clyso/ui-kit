<script setup lang="ts">
  import { ref } from 'vue';
  import { useRoute } from 'vue-router';
  import { CButton, CDataTable, CText, type TableColumn } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'owner', label: 'Owner' },
    { key: 'actions', type: 'actions' },
  ];

  const said = ref('');

  // Rows that lead to a page: a bucket's own. The examples' router follows
  // the link; the playground's address stays where it is.
  const route = useRoute();
  const linkColumns = columns.filter((column) => column.type !== 'actions');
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

    <CDataTable
      :columns="linkColumns"
      :data="BUCKETS.slice(0, 3)"
      row-key="id"
      aria-label="Buckets, each a link"
      :row-to="(row) => `/buckets/${row.id}`"
    />
    <CText tag="p">
      {{
        route.path.startsWith('/buckets/')
          ? `Went to ${route.path}`
          : 'Each row here is a link to its bucket. A ⌘ or Ctrl click, or the browser’s menu, opens it in a new tab.'
      }}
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
