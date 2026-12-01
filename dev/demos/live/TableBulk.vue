<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CBadge,
    CButton,
    CDataTable,
    CTag,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  const rows = ref<Bucket[]>([...BUCKETS]);
  const selected = ref<(string | number)[]>([]);

  const picked = computed(() =>
    rows.value.filter((row) => selected.value.includes(row.id)),
  );

  // Each action names how many rows it would touch: only the ones it can.
  const pausable = computed(() =>
    picked.value.filter((row) => row.status !== 'offline'),
  );

  function pause(): void {
    const keys = new Set(pausable.value.map((row) => row.id));

    rows.value = rows.value.map((row) =>
      keys.has(row.id) ? { ...row, status: 'offline' } : row,
    );
    selected.value = [];
  }

  function remove(): void {
    rows.value = rows.value.filter((row) => !selected.value.includes(row.id));
    selected.value = [];
  }

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'sizeGb',
      label: 'Size',
      type: 'number',
      align: 'right',
      format: formatSize,
    },
  ];
</script>

<template>
  <div class="table-bulk">
    <!-- Actions on the selected rows on the left, disabled while none is
         selected, so nothing moves when one is. The list's own on the right. -->
    <div class="table-bulk__bar">
      <!-- The count an action would touch, on its corner: none while 0. -->
      <CBadge
        :value="pausable.length"
        color="neutral"
      >
        <CButton
          size="sm"
          icon="pause"
          :disabled="pausable.length === 0"
          :aria-label="pausable.length ? `Pause ${pausable.length}` : undefined"
          @click="pause"
        >
          Pause
        </CButton>
      </CBadge>
      <CBadge
        :value="picked.length"
        color="neutral"
      >
        <CButton
          size="sm"
          variant="outline"
          color="error"
          icon="trash"
          :disabled="picked.length === 0"
          :aria-label="picked.length ? `Delete ${picked.length}` : undefined"
          @click="remove"
        >
          Delete
        </CButton>
      </CBadge>
      <CButton
        v-if="picked.length"
        size="sm"
        variant="ghost"
        @click="selected = []"
      >
        Clear selection
      </CButton>

      <CButton
        class="table-bulk__add"
        size="sm"
        variant="solid"
        icon="plus"
      >
        Add bucket
      </CButton>
    </div>

    <CDataTable
      v-model:checked-row-keys="selected"
      :columns="columns"
      :data="rows"
      row-key="id"
      :row-label="(row) => row.name"
      aria-label="Buckets"
      checkable
    >
      <template #cell-name="{ row }">
        <CText
          tone="strong"
          strong
          >{{ row.name }}</CText
        >
      </template>
      <template #cell-status="{ row }">
        <CTag
          :color="STATUS_TAGS[row.status].color"
          dot
          >{{ STATUS_TAGS[row.status].label }}</CTag
        >
      </template>
    </CDataTable>
  </div>
</template>

<style scoped>
  .table-bulk {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  /* Room above and between for the counts on the buttons' corners. */
  .table-bulk__bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    padding-top: var(--space-2);
  }

  .table-bulk__add {
    margin-left: auto;
  }
</style>
