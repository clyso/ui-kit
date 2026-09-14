<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import { useTheme } from '../../composables/useTheme';
  import type { ButtonSize, ButtonVariant } from '../../types/button';

  interface Props {
    /**
     * Visual role. `secondary` is the default because most buttons on a screen
     * are not the primary action — the design system allows one primary per
     * visible region.
     */
    variant?: ButtonVariant;

    /**
     * `md` follows the ambient density. `sm` and `lg` are fixed heights that
     * deliberately bypass density — use them rarely, when a specific layout
     * demands it.
     */
    size?: ButtonSize;

    /**
     * Blocks interaction and drops opacity. `click` is not emitted.
     */
    disabled?: boolean;

    /**
     * Shows a spinner in place of the label. The button keeps its width, so
     * layout does not shift. `click` is not emitted and `aria-busy` is set.
     */
    loading?: boolean;

    /**
     * Stretches to the full width of its container. For form footers, drawers
     * and narrow layouts where a button owns its row.
     */
    block?: boolean;

    /**
     * Square button with no label. Requires `label` for assistive technology.
     */
    iconOnly?: boolean;

    /**
     * Accessible name. Required when `iconOnly` — an icon alone tells a screen
     * reader nothing.
     */
    label?: string;

    /**
     * The native `type` attribute. Means what it means in HTML.
     */
    type?: 'button' | 'submit' | 'reset';

    /**
     * Element to render. `a` and `router-link` are the usual alternatives when
     * the button is really a navigation target.
     */
    as?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    variant: 'secondary',
    size: 'md',
    disabled: false,
    loading: false,
    block: false,
    iconOnly: false,
    label: undefined,
    type: 'button',
    as: 'button',
  });

  const emit = defineEmits<{
    (e: 'click', event: MouseEvent): void;
  }>();

  const slots = useSlots();
  const { theme } = useTheme();

  const isInert = computed(() => props.disabled || props.loading);

  /**
   * Only applied when there is no visible label. Setting `aria-label` on a
   * button that already shows text replaces what a screen reader announces
   * with something the user cannot see (WCAG 2.5.3, Label in Name).
   */
  const ariaLabel = computed(() => (props.iconOnly ? props.label : undefined));

  /**
   * High contrast collapses every semantic colour to the same yellow, so a
   * danger button cannot be told apart by colour alone. The design system
   * requires a non-colour signal; it has to be a real element rather than CSS
   * `content`, which does not render under forced colours and is not
   * translated.
   *
   * Skipped when the caller supplied an icon: that icon already is the shape
   * signal, and adding a second glyph next to it just looks broken.
   */
  const showsDangerMarker = computed(
    () => theme.value === 'hc' && props.variant === 'danger' && !slots.icon,
  );

  function onClick(event: MouseEvent): void {
    if (isInert.value) {
      return;
    }

    emit('click', event);
  }

  if (import.meta.env.DEV) {
    if (props.iconOnly && !props.label) {
      // eslint-disable-next-line no-console
      console.warn(
        '[CButton] iconOnly without a label: the button has no accessible name.',
      );
    }

    if (props.label && !props.iconOnly) {
      // eslint-disable-next-line no-console
      console.warn(
        '[CButton] label is only used for iconOnly buttons. On a button with visible text it would override what screen readers announce.',
      );
    }

    if (props.iconOnly && !slots.icon) {
      // eslint-disable-next-line no-console
      console.warn('[CButton] iconOnly without an icon slot renders nothing.');
    }
  }
</script>

<template>
  <component
    :is="as"
    class="c-button"
    :class="[
      `c-button--${variant}`,
      `c-button--${size}`,
      {
        'c-button--block': block,
        'c-button--icon-only': iconOnly,
        'c-button--loading': loading,
      },
    ]"
    :type="as === 'button' ? type : undefined"
    :disabled="as === 'button' ? disabled || loading : undefined"
    :aria-disabled="as === 'button' ? undefined : isInert || undefined"
    :aria-busy="loading || undefined"
    :aria-label="ariaLabel"
    @click="onClick"
  >
    <span
      v-if="showsDangerMarker"
      class="c-button__marker"
      aria-hidden="true"
      >&#10005;</span
    >

    <span
      v-if="$slots.icon"
      class="c-button__icon"
      aria-hidden="true"
    >
      <slot name="icon"></slot>
    </span>

    <span
      v-if="!iconOnly"
      class="c-button__label"
    >
      <slot></slot>
    </span>

    <span
      v-if="loading"
      class="c-button__spinner"
      aria-hidden="true"
    ></span>
  </component>
</template>

<style scoped>
  .c-button {
    position: relative;
    display: inline-flex;
    gap: var(--space-2);
    align-items: center;
    justify-content: center;
    height: var(--d-input-h);
    padding: 0 14px;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    background: transparent;
    border: var(--btn-border-width) solid transparent;
    border-radius: var(--radius-sm);
    transition:
      background-color var(--dur-base) var(--ease-precise),
      border-color var(--dur-base) var(--ease-precise),
      color var(--dur-base) var(--ease-precise);
  }

  .c-button:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .c-button:disabled,
  .c-button[aria-disabled='true'] {
    pointer-events: none;
    cursor: not-allowed;
    opacity: 0.4;
  }

  /* ── Sizes. sm and lg are fixed on purpose: they bypass density. ── */
  .c-button--sm {
    height: 30px;
    padding: 0 12px;
  }

  .c-button--lg {
    height: 44px;
    padding: 0 20px;
  }

  .c-button--icon-only {
    width: var(--d-input-h);
    padding: 0;
  }

  .c-button--sm.c-button--icon-only {
    width: 30px;
  }

  .c-button--lg.c-button--icon-only {
    width: 44px;
  }

  /*
   * Last, so it wins over the square icon-only widths above: `block` is an
   * instruction about the row, and a caller who asks an icon button to own its
   * row means it. Same specificity, so the order is what decides.
   */
  .c-button--block,
  .c-button--block.c-button--icon-only {
    width: 100%;
  }

  /* ── Variants. One rule each; the themes supply the values. ── */
  .c-button--primary {
    font-weight: var(--btn-primary-weight);
    color: var(--btn-primary-fg);
    background: var(--btn-primary-bg);
  }

  .c-button--primary:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--btn-primary-bg-hover);
  }

  .c-button--secondary {
    color: var(--btn-secondary-fg);
    border-color: var(--btn-secondary-border);
  }

  .c-button--secondary:hover:not(:disabled, [aria-disabled='true']) {
    color: var(--btn-secondary-fg-hover);
    border-color: var(--btn-secondary-border-hover);
  }

  .c-button--ghost {
    color: var(--btn-ghost-fg);
  }

  .c-button--ghost:hover:not(:disabled, [aria-disabled='true']) {
    color: var(--btn-ghost-fg-hover);
    background: var(--btn-ghost-bg-hover);
  }

  .c-button--danger {
    color: var(--btn-danger-fg);
    background: var(--btn-danger-bg);
  }

  .c-button--danger:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--btn-danger-bg-hover);
  }

  /* ── Parts ── */
  .c-button__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: var(--ico-sm);
    height: var(--ico-sm);
  }

  /*
   * The slot content is sized here rather than trusted to size itself. Icons
   * come from the design system's 24-grid sprite and usually carry width="24",
   * which would otherwise render at 24px inside a 14px slot and push the label
   * out of the button.
   */
  .c-button__icon > :deep(svg) {
    width: 100%;
    height: 100%;
    stroke-width: var(--bw-thin);
  }

  .c-button__marker {
    font-family: var(--font-mono);
    font-weight: 700;
  }

  .c-button--loading .c-button__label,
  .c-button--loading .c-button__icon,
  .c-button--loading .c-button__marker {
    visibility: hidden;
  }

  .c-button__spinner {
    position: absolute;
    top: 50%;
    left: 50%;
    width: var(--ico-sm);
    height: var(--ico-sm);
    margin: calc(var(--ico-sm) / -2) 0 0 calc(var(--ico-sm) / -2);
    border: var(--bw-base) solid currentcolor;
    border-top-color: transparent;
    border-radius: var(--radius-pill);
    animation: c-button-spin 0.7s linear infinite;
  }

  @keyframes c-button-spin {
    to {
      transform: rotate(1turn);
    }
  }

  /*
   * The blanket reduced-motion rule in density.css would freeze the spinner
   * mid-rotation, leaving a broken arc that reads as a rendering glitch rather
   * than as "busy". Close the ring instead: no motion, still legible.
   */
  @media (prefers-reduced-motion: reduce) {
    .c-button__spinner {
      border-top-color: currentcolor;
      opacity: 0.5;
    }
  }

  /* Forced colours: drop our own fills and let the system palette through. */
  @media (forced-colors: active) {
    .c-button {
      border-color: currentcolor;
    }

    .c-button--primary,
    .c-button--danger {
      color: ButtonText;
      background: ButtonFace;
    }
  }
</style>
