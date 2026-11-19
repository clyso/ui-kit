<script setup lang="ts">
  import { CEllipsis } from '../../../src';

  const FILES = [
    'replication-eu-central-to-stockholm-2024-11-20.log',
    'replication-eu-central-to-stockholm-2024-11-21.log',
    'replication-eu-central-to-stockholm-2024-11-22.log',
  ];
</script>

<template>
  <div class="ellipsis-tail">
    <p class="ellipsis-tail__hint">
      Drag the corner: the end stays, the middle gives way.
    </p>
    <div class="ellipsis-tail__box">
      <div class="ellipsis-tail__column">
        <span class="ellipsis-tail__label">tail 14</span>
        <CEllipsis
          v-for="file in FILES"
          :key="file"
          :tail="14"
          >{{ file }}</CEllipsis
        >
      </div>
      <div class="ellipsis-tail__column">
        <span class="ellipsis-tail__label">at the end</span>
        <CEllipsis
          v-for="file in FILES"
          :key="file"
          >{{ file }}</CEllipsis
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
  .ellipsis-tail {
    display: grid;
    gap: var(--space-2);
    width: 100%;
  }

  .ellipsis-tail__hint {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }

  .ellipsis-tail__box {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--space-5);
    box-sizing: border-box;
    width: 520px;
    min-width: 200px;
    max-width: 100%;
    padding: var(--space-3);
    overflow: hidden;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-1);
    resize: horizontal;
    border: var(--bw-hair) dashed var(--border);
  }

  .ellipsis-tail__column {
    display: grid;
    gap: var(--space-1);
    min-width: 0;
  }

  .ellipsis-tail__label {
    font-family: var(--font-sans);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
