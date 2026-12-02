<script setup lang="ts">
  import { CLogViewer } from '../../../src';
</script>

<template>
  <div class="log-states">
    <CLogViewer
      :lines="[]"
      loading
      :height="180"
      aria-label="Loading log"
    />
    <CLogViewer
      :lines="[]"
      :height="140"
      aria-label="Empty log"
    />
  </div>
</template>

<style scoped>
  .log-states {
    display: grid;
    width: 100%;
    gap: var(--space-4);
  }
</style>
