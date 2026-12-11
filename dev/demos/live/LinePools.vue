<script setup lang="ts">
  import { CLineChart } from '../../../src';
  import { HOURS, POOL_IOPS } from '../chart-data';
</script>

<template>
  <CLineChart
    class="line-pools"
    title="IOPS by pool · 24 h"
    :series="POOL_IOPS"
    :x-labels="HOURS"
  />
</template>

<style scoped>
  .line-pools {
    width: 100%;
  }
</style>
