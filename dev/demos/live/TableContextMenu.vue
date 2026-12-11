<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDataTable,
    CDropdown,
    CText,
    type DropdownOption,
    type Key,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sticky: 'start', minWidth: 140 },
    { key: 'cluster', label: 'Cluster', minWidth: 130 },
    { key: 'owner', label: 'Owner', minWidth: 140 },
    { key: 'status', label: 'Status', minWidth: 110 },
    { key: 'actions', type: 'actions', sticky: 'end' },
  ];

  const checked = ref<(string | number)[]>(['b-7d4f01', 'b-c3e817']);
  const said = ref('');

  // One list for the right-click and the row's button: a phone has no
  // right-click.
  function menuOf(bucket: Bucket): DropdownOption[] {
    return [
      { key: 'open', label: 'Open', icon: 'external-link' },
      { key: 'rename', label: 'Rename', icon: 'edit' },
      { key: 'copy', label: 'Copy name', icon: 'copy' },
      {
        key: 'pause',
        label: 'Pause sync',
        icon: 'pause',
        disabled: bucket.status === 'offline',
      },
      { type: 'divider', key: 'divider' },
      { key: 'delete', label: 'Delete', icon: 'trash', danger: true },
    ];
  }

  function run(key: Key, bucket: Bucket): void {
    said.value = `Chose ${key} for ${bucket.name}`;
  }
</script>

<template>
  <div class="table-context-menu">
    <CDataTable
      v-model:checked-row-keys="checked"
      :columns="columns"
      :data="BUCKETS"
      row-key="id"
      :row-label="(row) => row.name"
      :row-context-menu="menuOf"
      aria-label="Buckets"
      checkable
      @context-menu-select="run"
    >
      <template #cell-actions="{ row }">
        <CDropdown
          :options="menuOf(row)"
          placement="bottom-end"
          @select="(key) => run(key, row)"
        >
          <CButton
            variant="ghost"
            size="xs"
            icon="more-vertical"
            :label="`Actions for ${row.name}`"
          />
        </CDropdown>
      </template>
    </CDataTable>
    <CText tag="p">
      {{ said || 'Right-click a row, or press its ⋮ button.' }}
    </CText>
  </div>
</template>

<style scoped>
  .table-context-menu {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
