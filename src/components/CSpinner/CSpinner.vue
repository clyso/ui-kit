<script setup lang="ts">
  import type { SVGAttributes } from 'vue';
  import type { SpinnerSize } from '../../types/spinner';

  // Native attributes (`SVGAttributes`) go to the spinner's `<svg>`.
  interface Props extends /* @vue-ignore */ SVGAttributes {
    /**
     * The size: `sm` (14 px) inside a button, `md` (20 px) next to a label or
     * in a table cell, and `lg` (40 px) on its own in a panel, a page or an
     * empty state. `inherit` is 1em, so the spinner can replace an icon of the
     * same font size without moving anything around it.
     */
    size?: SpinnerSize;

    /**
     * What is loading, for screen readers. Give it only when no visible text
     * next to the spinner says so; the spinner then becomes a status. Without
     * it, the spinner is decorative and hidden from screen readers.
     */
    ariaLabel?: string;
  }

  withDefaults(defineProps<Props>(), {
    size: 'md',
    ariaLabel: undefined,
  });
</script>

<template>
  <svg
    class="c-spinner"
    :class="`c-spinner--${size}`"
    viewBox="0 0 44 44"
    focusable="false"
    :role="ariaLabel ? 'status' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel ? undefined : 'true'"
  >
    <circle
      cx="22"
      cy="22"
      r="20"
    />
  </svg>
</template>

<style scoped>
  .c-spinner {
    display: block;
    flex: none;
    color: inherit;
  }

  .c-spinner--sm {
    width: var(--spinner-size-sm);
    height: var(--spinner-size-sm);
  }

  .c-spinner--md {
    width: var(--spinner-size-md);
    height: var(--spinner-size-md);
  }

  .c-spinner--lg {
    width: var(--spinner-size-lg);
    height: var(--spinner-size-lg);
  }

  .c-spinner--inherit {
    width: 1em;
    height: 1em;
  }

  circle {
    fill: transparent;
    stroke: currentcolor;
    stroke-width: var(--spinner-stroke);
    stroke-linecap: round;
    stroke-dasharray: 125.6;
    transform-origin: 50% 50%;
    animation: c-spinner-arc var(--spinner-duration) linear infinite;
  }

  /* The arc shrinks and grows back while it turns. Its shortest is a tenth
     of the circle, never nothing: an offset of the whole dasharray hides it. */
  @keyframes c-spinner-arc {
    0% {
      transform: rotate(0deg);
      stroke-dashoffset: 26.4;
    }

    50% {
      transform: rotate(720deg);
      stroke-dashoffset: 113;
    }

    100% {
      transform: rotate(1080deg);
      stroke-dashoffset: 26.4;
    }
  }

  /* A spinner that stops looks like a hung page. Under reduced motion it keeps
     going, slower and in steps; the !important beats the blanket freeze in
     density.css. */
  @media (prefers-reduced-motion: reduce) {
    circle {
      animation-duration: var(--spinner-duration-reduced) !important;
      animation-timing-function: steps(8, end) !important;
      animation-iteration-count: infinite !important;
    }
  }
</style>
