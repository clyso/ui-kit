<script setup lang="ts">
  import { CEllipsis, CText } from '../../../src';
</script>

<template>
  <div class="ellipsis-fits">
    <div class="ellipsis-fits__cell">
      <CText
        size="sm"
        tone="muted"
      >
        Fits
      </CText>
      <CEllipsis>backup-writer</CEllipsis>
    </div>
    <div class="ellipsis-fits__cell">
      <CText
        size="sm"
        tone="muted"
      >
        Cut
      </CText>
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
</style>
