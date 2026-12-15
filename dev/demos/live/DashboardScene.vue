<script setup lang="ts">
  import {
    CCard,
    CDashboard,
    CLineChart,
    CStatCard,
    CStackedBar,
  } from '../../../src';
  import { HOURS, POOLS, THROUGHPUT } from '../chart-data';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CDashboard
    v-bind="$attrs"
    class="dashboard-scene"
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
    <template #item-objects>
      <CStatCard
        label="Objects"
        :value="1.24"
        :precision="2"
        unit="B"
        note="today"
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
    <template #item-pools>
      <CCard
        title="Capacity by pool"
        meta="TiB"
      >
        <CStackedBar :data="POOLS" />
      </CCard>
    </template>
  </CDashboard>
</template>

<style scoped>
  /* The whole width, so the columns have room. */
  .dashboard-scene {
    width: 100%;
  }
</style>
