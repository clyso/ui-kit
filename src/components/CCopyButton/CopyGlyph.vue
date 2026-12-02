<script setup lang="ts">
  import type { IconName } from '../../icons/registry';
  import CIcon from '../CIcon/CIcon.vue';

  // The copy icon, and for a moment the result: a tick that draws itself,
  // or a cross. Shared by CCopyButton and CCopyAs.
  defineProps<{ state: 'idle' | 'copied' | 'failed' }>();

  const ICONS: Record<'idle' | 'copied' | 'failed', IconName> = {
    idle: 'copy',
    copied: 'check',
    failed: 'x',
  };
</script>

<template>
  <span class="c-copy-glyph">
    <Transition name="c-copy-glyph__swap">
      <CIcon
        :key="state"
        class="c-copy-glyph__icon"
        :class="`c-copy-glyph__icon--${state}`"
        :name="ICONS[state]"
      />
    </Transition>
  </span>
</template>

<style scoped>
  /* One cell for the icon going and the one coming, so they cross over. */
  .c-copy-glyph {
    display: inline-grid;
  }

  .c-copy-glyph__icon {
    grid-area: 1 / 1;
  }

  .c-copy-glyph__icon--copied {
    color: var(--copy-done-fg);
  }

  .c-copy-glyph__icon--failed {
    color: var(--copy-failed-fg);
  }

  /* The tick draws itself, the cross too. */
  .c-copy-glyph__icon--copied :deep(path),
  .c-copy-glyph__icon--failed :deep(path) {
    stroke-dasharray: 30;
    stroke-dashoffset: 30;
    animation: c-copy-glyph-draw var(--dur-slow) var(--ease-precise) forwards;
  }

  @keyframes c-copy-glyph-draw {
    to {
      stroke-dashoffset: 0;
    }
  }

  .c-copy-glyph__swap-enter-active,
  .c-copy-glyph__swap-leave-active {
    transition:
      opacity var(--dur-fast) var(--ease-precise),
      transform var(--dur-fast) var(--ease-precise);
  }

  .c-copy-glyph__swap-enter-from,
  .c-copy-glyph__swap-leave-to {
    opacity: 0;
    transform: scale(0.6);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-copy-glyph__icon--copied :deep(path),
    .c-copy-glyph__icon--failed :deep(path) {
      stroke-dashoffset: 0;
      animation: none;
    }

    .c-copy-glyph__swap-enter-active,
    .c-copy-glyph__swap-leave-active {
      transition: none;
    }
  }
</style>
