<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDataTable,
    CDescriptionItem,
    CDescriptionList,
    CDrawer,
    CTag,
    CText,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, STATUS_TAGS, formatSize, type Bucket } from '../table-data';

  const open = ref(false);
  const current = ref<Bucket | null>(null);
  // Kept between openings, as an app would keep it for the user.
  const width = ref(480);

  function show(row: Bucket): void {
    current.value = row;
    open.value = true;
  }

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'status', label: 'Status' },
    { key: 'sizeGb', label: 'Size', type: 'number', format: formatSize },
  ];
</script>

<template>
  <div class="drawer-details">
    <CDataTable
      :columns="columns"
      :data="BUCKETS.slice(0, 4)"
      row-key="id"
      aria-label="Buckets"
      clickable
      @row-click="show"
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

    <CDrawer
      v-model:show="open"
      v-model:width="width"
      eyebrow="Bucket"
    >
      <template #title>
        {{ current?.name }}
        <CTag
          v-if="current"
          :color="STATUS_TAGS[current.status].color"
          dot
          >{{ STATUS_TAGS[current.status].label }}</CTag
        >
      </template>
      <template #description>
        {{ current?.cluster }} · {{ current?.city }}
      </template>

      <template v-if="current">
        <CDescriptionList title="Details">
          <CDescriptionItem label="Owner">{{ current.owner }}</CDescriptionItem>
          <CDescriptionItem label="Objects">{{
            current.objects.toLocaleString('en')
          }}</CDescriptionItem>
          <CDescriptionItem label="Size">{{
            formatSize(current.sizeGb)
          }}</CDescriptionItem>
          <CDescriptionItem label="Versioning">{{
            current.versioning ? 'On' : 'Off'
          }}</CDescriptionItem>
          <CDescriptionItem
            label="Bucket ID"
            type="id"
            >{{ current.id }}</CDescriptionItem
          >
        </CDescriptionList>
        <CDescriptionList title="Activity">
          <CDescriptionItem :label="current.updated"
            >Quota changed by {{ current.owner }}</CDescriptionItem
          >
        </CDescriptionList>
      </template>

      <template #footer>
        <CButton
          variant="solid"
          icon="edit"
          >Edit bucket</CButton
        >
        <CButton @click="open = false">Done</CButton>
      </template>
    </CDrawer>
  </div>
</template>

<style scoped>
  .drawer-details {
    width: 100%;
  }
</style>
