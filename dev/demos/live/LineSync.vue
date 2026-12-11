<script setup lang="ts">
  import { CLineChart } from '../../../src';
  import { GATEWAY_LATENCY, HOUR_TIMES, THROUGHPUT } from '../chart-data';

  const ms = (value: number) => `${value} ms`;
</script>

<template>
  <!-- One cluster's dashboard: point at 15:00 on either chart, and the
       other shows 15:00 too. -->
  <div class="line-sync">
    <CLineChart
      title="Throughput · 24 h · MiB/s"
      group="frankfurt"
      :series="THROUGHPUT.slice(0, 2)"
      :timestamps="HOUR_TIMES"
    />
    <CLineChart
      title="Gateway latency · p99 · 24 h"
      group="frankfurt"
      :series="GATEWAY_LATENCY"
      :timestamps="HOUR_TIMES"
      :format="ms"
    />
  </div>
</template>

<style scoped>
  .line-sync {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--page-card-min-w)), 1fr)
    );
    gap: var(--space-7) var(--space-4);
    width: 100%;
  }
</style>
