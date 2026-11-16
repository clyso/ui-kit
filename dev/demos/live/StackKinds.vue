<script setup lang="ts">
  import { CStackedBar } from '../../../src';
  import { OBJECT_SIZES } from '../chart-data';

  const objects = (value: number) =>
    `${new Intl.NumberFormat('en', { notation: 'compact' }).format(value)} objects`;
</script>

<template>
  <div class="stack-kinds">
    <CStackedBar
      title="Object size distribution · 1.2 M objects"
      kind="sequence"
      :items="OBJECT_SIZES"
      :format="objects"
    />
  </div>
</template>

<style scoped>
  .stack-kinds {
    width: 100%;
    max-width: 720px;
  }
</style>
