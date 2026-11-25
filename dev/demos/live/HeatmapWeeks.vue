<script setup lang="ts">
  import { CHeatmap } from '../../../src';
  import { WEEKS, WEEK_LABELS } from '../chart-data';

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
</script>

<template>
  <div class="heatmap-weeks">
    <CHeatmap
      title="Objects written · last 8 weeks · millions"
      :data="WEEKS"
      :row-labels="WEEK_LABELS"
      :column-labels="DAYS"
      :format="(value) => `${value} M objects`"
      less-text="Quiet"
      more-text="Busy"
    />
  </div>
</template>

<style scoped>
  .heatmap-weeks {
    width: 100%;
    max-width: 360px;
  }
</style>
