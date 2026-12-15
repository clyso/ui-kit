<script setup lang="ts">
  import { CDashboard, CStatCard, type DashboardItem } from '../../../src';

  // Without `editable` the blocks stand still: the layout is the page's.
  const layout: DashboardItem[] = [
    { key: 'pools', x: 0, y: 0, w: 4, h: 3 },
    { key: 'buckets', x: 4, y: 0, w: 4, h: 3 },
    { key: 'users', x: 8, y: 0, w: 4, h: 3 },
    { key: 'placement', x: 0, y: 3, w: 6, h: 3 },
    { key: 'scrub', x: 6, y: 3, w: 6, h: 3 },
  ];

  // Blocks drawn alike take one `#item` slot and look their content up
  // by the block's key.
  const METRICS: Record<string, InstanceType<typeof CStatCard>['$props']> = {
    pools: { label: 'Pools', value: 14, note: '3 erasure-coded' },
    buckets: { label: 'Buckets', value: 1208, note: 'across 46 tenants' },
    users: { label: 'Users', value: 312, note: '4 suspended' },
    placement: {
      label: 'Placement groups clean',
      value: 99.6,
      precision: 1,
      unit: '%',
      color: 'success',
      note: '4,081 of 4,096',
    },
    scrub: {
      label: 'Oldest deep scrub',
      value: 6,
      unit: 'days',
      color: 'warning',
      note: 'osd.42, due in 1 day',
    },
  };
</script>

<template>
  <CDashboard
    class="dashboard-static"
    :layout="layout"
  >
    <template #item="{ item }">
      <CStatCard v-bind="METRICS[item.key]" />
    </template>
  </CDashboard>
</template>

<style scoped>
  .dashboard-static {
    width: 100%;
  }
</style>
