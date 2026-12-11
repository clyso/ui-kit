<script setup lang="ts">
  import { CLineChart } from '../../../src';
  import { GATEWAY_LATENCY, HOURS } from '../chart-data';

  const ms = (value: number) => `${value} ms`;
</script>

<template>
  <CLineChart
    class="line-units"
    title="Gateway latency · p99 · 24 h"
    :series="GATEWAY_LATENCY"
    :x-labels="HOURS"
    :format="ms"
    :height="160"
    :threshold="50"
    threshold-text="SLO"
  />
</template>

<style scoped>
  .line-units {
    width: 100%;
  }
</style>
