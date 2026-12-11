<script setup lang="ts">
  import { CBarChart } from '../../../src';
  import { BUCKET_TRAFFIC } from '../chart-data';

  // Each tier's used capacity in the three clusters, hot to cold.
  const TIERS = [
    { label: 'NVMe', value: [96, 64, 18] },
    { label: 'SSD', value: [412, 288, 120] },
    { label: 'HDD', value: [1322, 940, 610] },
    { label: 'Tape', value: [0, 420, 0] },
  ];
</script>

<template>
  <div class="bar-groups">
    <CBarChart
      title="Traffic by bucket · 24 h · GiB"
      :series="['Read', 'Written']"
      :data="BUCKET_TRAFFIC"
    />
    <CBarChart
      title="Used by tier · TiB"
      :series="['Frankfurt', 'Stockholm', 'Vienna']"
      :data="TIERS"
      :sort="false"
    />
  </div>
</template>

<style scoped>
  .bar-groups {
    display: grid;
    gap: var(--space-7);
    width: 100%;
    max-width: 560px;
  }
</style>
