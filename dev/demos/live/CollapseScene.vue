<script setup lang="ts">
  import { CCollapseTransition, CText } from '../../../src';

  defineProps<{ show?: boolean; disabled?: boolean; text?: string }>();
</script>

<template>
  <div class="scene">
    <div class="scene__row">
      <CText tone="strong">Recovery</CText>
      <CText tone="muted">14 OSDs · running</CText>
    </div>

    <CCollapseTransition
      :show="show"
      :disabled="disabled"
    >
      <CText
        tag="p"
        class="scene__body"
        >{{ text }}</CText
      >
    </CCollapseTransition>

    <div class="scene__row scene__row--last">
      <CText tone="strong">Deep scrub</CText>
      <CText tone="muted">next at 02:00</CText>
    </div>
  </div>
</template>

<style scoped>
  .scene {
    box-sizing: border-box;
    width: 100%;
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

  .scene__body {
    margin: 0;
    padding: var(--space-3) var(--space-4);
    line-height: 1.55;
    background: var(--bg-deep);
    border-bottom: var(--bw-hair) solid var(--border);
  }
</style>
