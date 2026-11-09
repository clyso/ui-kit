<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDataTable, CTag, type TableColumn } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      kind: 'number',
      align: 'right',
      format: formatSize,
    },
    { key: 'actions', kind: 'actions' },
  ];

  const expanded = ref<(string | number)[]>(['b-7d4f01']);
  const selected = ref<(string | number)[]>([]);
</script>

<template>
  <div class="table-expand">
    <p class="table-expand__count">
      {{ selected.length ? `${selected.length} selected` : 'Nothing selected' }}
    </p>

    <CDataTable
      v-model:expanded="expanded"
      v-model:selected="selected"
      :columns="columns"
      :rows="BUCKETS"
      row-key="id"
      :row-label="(row) => row.name"
      :row-selectable="(row) => row.status !== 'offline'"
      label="Buckets"
      selectable
    >
      <template #cell-name="{ row }">
        <b>{{ row.name }}</b>
      </template>
      <template #cell-status="{ row }">
        <CTag
          :type="STATUS_TAGS[row.status].type"
          dot
          >{{ STATUS_TAGS[row.status].label }}</CTag
        >
      </template>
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
        <dl class="table-expand__facts">
          <div>
            <dt>Cluster</dt>
            <dd>{{ row.cluster }}, {{ row.city }}</dd>
          </div>
          <div>
            <dt>Objects</dt>
            <dd>{{ row.objects.toLocaleString('en') }}</dd>
          </div>
          <div>
            <dt>Versioning</dt>
            <dd>{{ row.versioning ? 'On' : 'Off' }}</dd>
          </div>
          <div>
            <dt>Updated</dt>
            <dd>{{ row.updated }}</dd>
          </div>
        </dl>
        <CButton
          size="sm"
          @click="collapse"
          >Done</CButton
        >
      </template>
    </CDataTable>
  </div>
</template>

<style scoped>
  .table-expand {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .table-expand__count {
    margin: 0;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--fg-1);
  }

  .table-expand__facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(160px, 100%), 1fr));
    gap: var(--space-3);
    margin: 0 0 var(--space-3);
  }

  .table-expand__facts dt {
    font-size: var(--d-text-meta);
    color: var(--fg-3);
  }

  .table-expand__facts dd {
    margin: 2px 0 0;
    color: var(--fg-1);
  }
</style>
