<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CCard,
    CDashboard,
    CSegmented,
    CStack,
    type DashboardItem,
  } from '../../../src';

  const column = ref(6);
  const layout = ref<DashboardItem[]>([
    { key: 'a', x: 0, y: 0, w: 2, h: 2 },
    { key: 'b', x: 2, y: 0, w: 2, h: 2 },
    { key: 'c', x: 4, y: 0, w: 2, h: 2 },
    { key: 'd', x: 0, y: 2, w: 3, h: 2 },
    { key: 'e', x: 3, y: 2, w: 3, h: 2 },
  ]);
</script>

<template>
  <CStack class="dashboard-columns">
    <CSegmented
      v-model="column"
      aria-label="Columns"
      :options="[
        { value: 4, label: '4 columns' },
        { value: 6, label: '6 columns' },
        { value: 12, label: '12 columns' },
      ]"
    />

    <CDashboard
      v-model:layout="layout"
      :column="column"
      editable
    >
      <template #item="{ item }">
        <CCard
          :title="`Block ${String(item.key).toUpperCase()}`"
          :meta="`${item.w} × ${item.h}`"
        />
      </template>
    </CDashboard>
  </CStack>
</template>

<style scoped>
  .dashboard-columns {
    width: 100%;
  }
</style>
