<script setup lang="ts">
  import { CButton, CText } from '../../../src';
  import type { ButtonColor, ButtonVariant } from '../../../src';

  // One line per pair that is drawn: at rest, loading, disabled.
  const PAIRS: { variant: ButtonVariant; color?: ButtonColor }[] = [
    { variant: 'solid' },
    { variant: 'outline' },
    { variant: 'soft' },
    { variant: 'ghost' },
    { variant: 'link' },
    { variant: 'link', color: 'primary' },
    { variant: 'solid', color: 'error' },
    { variant: 'outline', color: 'error' },
    ...(['info', 'success', 'warning', 'error'] as const).flatMap((color) => [
      { variant: 'soft' as const, color },
      { variant: 'ghost' as const, color },
    ]),
  ];

  const nameOf = ({ variant, color }: (typeof PAIRS)[number]): string =>
    color ? `${variant} · ${color}` : variant;

  // On `soft` and `ghost` an error is a failure's colour, not a deletion.
  const textOf = ({ variant, color }: (typeof PAIRS)[number]): string => {
    if (variant === 'soft' || variant === 'ghost') {
      return color ? 'Retry' : 'Add cluster';
    }

    return color === 'error' ? 'Delete' : 'Add cluster';
  };
</script>

<template>
  <div class="button-states">
    <div
      v-for="pair in PAIRS"
      :key="nameOf(pair)"
      class="button-states__row"
    >
      <CText
        class="button-states__name"
        size="sm"
        tone="muted"
        mono
        >{{ nameOf(pair) }}</CText
      >
      <div class="button-states__buttons">
        <CButton
          :variant="pair.variant"
          :color="pair.color"
          >{{ textOf(pair) }}</CButton
        >
        <CButton
          :variant="pair.variant"
          :color="pair.color"
          loading
          >{{ textOf(pair) }}</CButton
        >
        <CButton
          :variant="pair.variant"
          :color="pair.color"
          disabled
          >{{ textOf(pair) }}</CButton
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
