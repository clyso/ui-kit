<script setup lang="ts">
  import {
    CDensityPicker,
    CThemePicker,
    useDensity,
    useTheme,
  } from '../../../src';

  const { theme } = useTheme();
  const { density } = useDensity();
</script>

<template>
  <div class="pickers-in-header">
    <span class="pickers-in-header__now"
      >The page is <b>{{ theme }}</b
      >, <b>{{ density }}</b
      >.</span
    >
    <span class="pickers-in-header__end">
      <CThemePicker />
      <CDensityPicker />
    </span>
  </div>
</template>

<style scoped>
  .pickers-in-header {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    width: 100%;
    height: 56px;
    padding: 0 var(--space-4);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .pickers-in-header__now {
    flex: 1;
    font-size: var(--d-text-base);
    color: var(--fg-2);
  }

  .pickers-in-header__end {
    display: flex;
    gap: var(--space-1);
  }
</style>
