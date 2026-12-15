<script setup lang="ts">
  import { CEllipsis, CText } from '../../../src';

  const FILES = [
    'replication-eu-central-to-stockholm-2024-11-20.log',
    'replication-eu-central-to-stockholm-2024-11-21.log',
    'replication-eu-central-to-stockholm-2024-11-22.log',
  ];
</script>

<template>
  <div class="ellipsis-tail">
    <CText
      tag="p"
      size="sm"
      tone="muted"
    >
      Drag the corner of the box to resize it. On the left, the last 14
      characters always stay visible and the middle is cut. On the right, the
      end is cut.
    </CText>
    <div class="ellipsis-tail__box">
      <div class="ellipsis-tail__column">
        <CText
          size="sm"
          tone="muted"
          >tail 14</CText
        >
        <CEllipsis
          v-for="file in FILES"
          :key="file"
          :tail="14"
          >{{ file }}</CEllipsis
        >
      </div>
      <div class="ellipsis-tail__column">
        <CText
          size="sm"
          tone="muted"
          >at the end</CText
        >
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
  /* One column no wider than the card: the 520 px box never pushes it. */
  .ellipsis-tail {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    width: 100%;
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
</style>
