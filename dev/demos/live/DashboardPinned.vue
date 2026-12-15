<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CCard,
    CDashboard,
    CLineChart,
    CStatCard,
    type DashboardItem,
  } from '../../../src';
  import { HOURS, THROUGHPUT } from '../chart-data';

  // `static` pins a block: the health line stays on top and the clock at
  // the right; the user arranges the rest around them.
  const layout = ref<DashboardItem[]>([
    { key: 'health', x: 0, y: 0, w: 12, h: 2, static: true },
    { key: 'used', x: 0, y: 2, w: 3, h: 3 },
    { key: 'objects', x: 3, y: 2, w: 3, h: 3 },
    { key: 'clock', x: 9, y: 2, w: 3, h: 3, static: true },
    { key: 'throughput', x: 0, y: 5, w: 9, h: 5, minH: 4 },
  ]);
</script>

<template>
  <CDashboard
    v-model:layout="layout"
    class="dashboard-pinned"
    editable
  >
    <template #item-health>
      <CCard
        title="Cluster health"
        description="HEALTH_OK · 96 OSDs up · last check 2 minutes ago"
      />
    </template>
    <template #item-used>
      <CStatCard
        label="Raw capacity used"
        :value="64.1"
        :precision="1"
        unit="%"
      />
    </template>
    <template #item-objects>
      <CStatCard
        label="Objects"
        :value="1.24"
        :precision="2"
        unit="B"
      />
    </template>
    <template #item-clock>
      <CStatCard
        label="Cluster time"
        value="14:32"
        unit="UTC"
      />
    </template>
    <template #item-throughput>
      <CCard
        title="Throughput"
        meta="MiB/s · 24 h"
      >
        <CLineChart
          :series="THROUGHPUT"
          :x-labels="HOURS"
          fill
        />
      </CCard>
    </template>
  </CDashboard>
</template>

<style scoped>
  .dashboard-pinned {
    width: 100%;
  }
</style>
