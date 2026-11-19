<script setup lang="ts">
  import { CEllipsis } from '../../../src';
</script>

<template>
  <div class="ellipsis-fits">
    <div class="ellipsis-fits__cell">
      <span class="ellipsis-fits__label">Fits</span>
      <CEllipsis>backup-writer</CEllipsis>
    </div>
    <div class="ellipsis-fits__cell">
      <span class="ellipsis-fits__label">Cut</span>
      <CEllipsis>replication-eu-central-to-stockholm-archive</CEllipsis>
    </div>
  </div>
</template>

<style scoped>
  .ellipsis-fits {
    display: grid;
    gap: var(--space-2);
    width: 220px;
    max-width: 100%;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .ellipsis-fits__cell {
    display: grid;
    grid-template-columns: 40px minmax(0, 1fr);
    gap: var(--space-2);
    align-items: baseline;
  }

  .ellipsis-fits__label {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
