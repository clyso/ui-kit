<script setup lang="ts">
  import { CButton, CConfigProvider, CInput } from '../../../src';

  const DENSITIES = ['compact', 'cozy', 'comfortable'] as const;
</script>

<template>
  <div class="config-density">
    <!-- A scoped density: the controls inside size by it, the page by its own. -->
    <CConfigProvider
      v-for="density in DENSITIES"
      :key="density"
      class="config-density__one"
      :density="density"
      target="self"
    >
      <span class="config-density__name">{{ density }}</span>
      <CInput
        model-value="Frankfurt"
        :label="`City, ${density}`"
      />
      <CButton variant="primary">Save</CButton>
    </CConfigProvider>
  </div>
</template>

<style scoped>
  .config-density {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--space-5);
    width: 100%;
  }

  .config-density__one {
    display: grid;
    gap: var(--space-2);
    align-content: start;
    justify-items: start;
  }

  .config-density__one > :deep(.c-input) {
    justify-self: stretch;
  }

  .config-density__name {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
