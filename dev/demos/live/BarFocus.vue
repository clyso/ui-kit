<script setup lang="ts">
  import { CBarChart } from '../../../src';
  import { BUCKET_SIZES } from '../chart-data';
</script>

<template>
  <div class="bar-focus">
    <CBarChart
      title="Storage by bucket · TiB"
      :items="BUCKET_SIZES"
      focus="video-raw-anna-berg"
    />
    <CBarChart
      title="Quota used · TiB of 1000"
      :items="BUCKET_SIZES.slice(0, 3)"
      :max="1000"
    />
  </div>
</template>

<style scoped>
  .bar-focus {
    display: grid;
    gap: var(--space-7);
    width: 100%;
    max-width: 560px;
  }
</style>
