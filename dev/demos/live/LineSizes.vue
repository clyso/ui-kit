<script setup lang="ts">
  import { CLineChart } from '../../../src';
  import { HOURS, THROUGHPUT } from '../chart-data';
</script>

<template>
  <div class="line-sizes">
    <div class="line-sizes__compact">
      <CLineChart
        title="Throughput · 24 h · MiB/s"
        :series="THROUGHPUT"
        :x-labels="HOURS"
      />
    </div>
    <CLineChart
      title="Throughput · 24 h · MiB/s"
      :series="THROUGHPUT"
      :x-labels="HOURS"
    />
  </div>
</template>

<style scoped>
  .line-sizes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-7);
    width: 100%;
  }

  /* As in a card or a drawer. */
  .line-sizes__compact {
    width: 360px;
    max-width: 100%;
  }
</style>
