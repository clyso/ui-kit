<script setup lang="ts">
  import { CButton, CText } from '../../../src';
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
      <CText
        class="button-states__name"
        size="sm"
        tone="muted"
        mono
        >{{ variant }}</CText
      >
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
  }

  .button-states__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
  }
</style>
