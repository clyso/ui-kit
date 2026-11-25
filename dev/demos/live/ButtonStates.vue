<script setup lang="ts">
  import { CButton } from '../../../src';
  import type { ButtonVariant } from '../../../src';

  // One line per variant: at rest, loading, disabled.
  const VARIANTS: ButtonVariant[] = [
    'primary',
    'secondary',
    'tertiary',
    'ghost',
    'link',
    'link-accent',
    'danger',
    'danger-outline',
  ];

  const textOf = (variant: ButtonVariant): string =>
    variant.startsWith('danger') ? 'Delete' : 'Add cluster';
</script>

<template>
  <div class="button-states">
    <div
      v-for="variant in VARIANTS"
      :key="variant"
      class="button-states__row"
    >
      <code class="button-states__name">{{ variant }}</code>
      <div class="button-states__buttons">
        <CButton :variant="variant">{{ textOf(variant) }}</CButton>
        <CButton
          :variant="variant"
          loading
          >{{ textOf(variant) }}</CButton
        >
        <CButton
          :variant="variant"
          disabled
          >{{ textOf(variant) }}</CButton
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
  .button-states {
    display: grid;
    gap: var(--space-3);
  }

  .button-states__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
    align-items: center;
  }

  .button-states__name {
    width: 120px;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }

  .button-states__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
  }
</style>
