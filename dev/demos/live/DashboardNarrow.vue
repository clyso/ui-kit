<script setup lang="ts">
  import {
    CCard,
    CDashboard,
    CSparkline,
    CStatCard,
    type DashboardItem,
  } from '../../../src';

  const layout: DashboardItem[] = [
    { key: 'used', x: 0, y: 0, w: 6, h: 3 },
    { key: 'iops', x: 6, y: 0, w: 6, h: 3 },
    { key: 'alerts', x: 0, y: 3, w: 12, h: 2 },
  ];
</script>

<template>
  <CDashboard
    class="dashboard-narrow"
    :layout="layout"
    editable
  >
    <template #item-used>
      <CStatCard
        label="Raw capacity used"
        :value="64.1"
        :precision="1"
        unit="%"
        note="847 of 1,322 TiB"
      />
    </template>
    <template #item-iops>
      <CStatCard
        label="Client IOPS"
        :value="48.2"
        :precision="1"
        unit="k"
        color="info"
      >
        <template #chart>
          <CSparkline
            :data="[31, 30, 33, 39, 43, 45, 47, 45, 46, 49, 48]"
            area
          />
        </template>
      </CStatCard>
    </template>
    <template #item-alerts>
      <CCard
        title="Alerts"
        description="2 OSDs near full in hdd-frankfurt."
      />
    </template>
  </CDashboard>
</template>

<style scoped>
  /* A phone's width: the blocks stand in one column. */
  .dashboard-narrow {
    width: 100%;
    max-width: 360px;
  }
</style>
