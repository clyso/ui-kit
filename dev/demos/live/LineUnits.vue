<script setup lang="ts">
  import { CLineChart, type LineSeries } from '../../../src';
  import { HOURS } from '../chart-data';

  // p99 latency of the gateways, in milliseconds.
  const LATENCY: LineSeries[] = [
    {
      name: 'rgw.frankfurt',
      data: HOURS.map(
        (_, hour) => 18 + ((hour * 7) % 11) + (hour > 13 && hour < 17 ? 40 : 0),
      ),
    },
    {
      name: 'rgw.stockholm',
      data: HOURS.map((_, hour) => 22 + ((hour * 5) % 9)),
    },
  ];

  const ms = (value: number) => `${value} ms`;
</script>

<template>
  <CLineChart
    class="line-units"
    title="Gateway latency · p99 · 24 h"
    :series="LATENCY"
    :x-labels="HOURS"
    :format="ms"
    :height="160"
    :threshold="50"
    threshold-label="SLO"
  />
</template>

<style scoped>
  .line-units {
    width: 100%;
  }
</style>
