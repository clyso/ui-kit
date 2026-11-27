<script setup lang="ts">
  // The first line of a chart readout or a chart's tooltip: what the
  // values below it are for ("14:00", "Raw capacity").
  defineSlots<{
    /** The heading text. */
    default(): unknown;
  }>();
</script>

<template>
  <span class="c-chart-readout__head"><slot></slot></span>
</template>

<style scoped>
  .c-chart-readout__head {
    font-size: var(--d-text-meta);
    opacity: var(--chart-readout-head-opacity);
  }
</style>
