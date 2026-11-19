<script setup lang="ts">
  import { CEllipsis } from '../../../src';

  const TEXT =
    'Replication to Stockholm is paused until the link to the second site is back; writes keep going to Frankfurt and are copied to Stockholm when it returns, oldest first.';
</script>

<template>
  <div class="ellipsis-lines">
    <div
      v-for="lines in [1, 2, 3]"
      :key="lines"
      class="ellipsis-lines__cell"
    >
      <span class="ellipsis-lines__label">lines {{ lines }}</span>
      <CEllipsis :lines="lines">{{ TEXT }}</CEllipsis>
    </div>
  </div>
</template>

<style scoped>
  .ellipsis-lines {
    display: grid;
    gap: var(--space-4);
    width: 320px;
    max-width: 100%;
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .ellipsis-lines__cell {
    display: grid;
    gap: var(--space-1);
  }

  .ellipsis-lines__label {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
