<script setup lang="ts">
  import { CLineChart } from '../../../src';
  import { HOURS, POOL_IOPS } from '../chart-data';
</script>

<template>
  <!-- The box's height comes from its style, not from the chart: drag its
       bottom right corner to change it. -->
  <div class="line-fill">
    <CLineChart
      title="IOPS by pool · 24 h"
      :series="POOL_IOPS"
      :x-labels="HOURS"
      fill
    />
  </div>
</template>

<style scoped>
  .line-fill {
    box-sizing: border-box;
    width: 100%;
    height: 320px;
    min-height: 200px;
    padding: var(--space-4);
    max-height: 600px;
    overflow: hidden;
    resize: vertical;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }
</style>
