<script setup lang="ts">
  import { CCollapseTransition } from '../../../src';

  defineProps<{ show?: boolean; text?: string }>();
</script>

<template>
  <div class="scene">
    <div class="scene__row">
      Recovery
      <span class="scene__meta">14 OSDs · running</span>
    </div>

    <CCollapseTransition :show="show">
      <p class="scene__body">{{ text }}</p>
    </CCollapseTransition>

    <div class="scene__row scene__row--last">
      Deep scrub
      <span class="scene__meta">next at 02:00</span>
    </div>
  </div>
</template>

<style scoped>
  .scene {
    width: 100%;
    font-size: var(--fs-sm);
    color: var(--fg-1);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .scene__row {
    display: flex;
    justify-content: space-between;
    padding: var(--space-3) var(--space-4);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .scene__row--last {
    border-bottom: none;
  }

  .scene__meta {
    color: var(--fg-3);
  }

  .scene__body {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    line-height: 1.55;
    color: var(--fg-2);
    background: var(--bg-deep);
    border-bottom: var(--bw-hair) solid var(--border);
  }
</style>
