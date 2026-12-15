<script setup lang="ts">
  import { ref } from 'vue';
  import { CCard, CDashboard, type DashboardItem } from '../../../src';

  // `minW`, `maxW`, `minH` and `maxH` hold a block's size, in columns and
  // rows, however it is resized.
  const layout = ref<DashboardItem[]>([
    {
      key: 'fixed',
      x: 0,
      y: 0,
      w: 4,
      h: 3,
      minW: 4,
      maxW: 4,
      minH: 3,
      maxH: 3,
    },
    { key: 'wide', x: 4, y: 0, w: 8, h: 3, minW: 6, minH: 2, maxH: 4 },
    { key: 'free', x: 0, y: 3, w: 6, h: 3 },
    { key: 'small', x: 6, y: 3, w: 4, h: 2, maxW: 4, maxH: 3 },
  ]);
</script>

<template>
  <CDashboard
    v-model:layout="layout"
    class="dashboard-limits"
    editable
  >
    <template #item-fixed>
      <CCard
        title="Fixed size"
        description="Always 4 columns by 3 rows. It can be moved but not resized."
      />
    </template>
    <template #item-wide>
      <CCard
        title="Wide"
        description="At least 6 columns wide and 2 to 4 rows tall."
      />
    </template>
    <template #item-free>
      <CCard
        title="No limits"
        description="Any size, from 1 column by 1 row up to the whole width, and any height."
      />
    </template>
    <template #item-small>
      <CCard
        title="Small"
        description="At most 4 columns by 3 rows."
      />
    </template>
  </CDashboard>
</template>

<style scoped>
  .dashboard-limits {
    width: 100%;
  }
</style>
