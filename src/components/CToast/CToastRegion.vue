<script setup lang="ts">
  import { removeToast, toasts } from '../../composables/toastStore';
  import CToast from './CToast.vue';
</script>

<template>
  <div
    class="c-toast-region"
    aria-live="polite"
    aria-relevant="additions"
  >
    <!-- One live region, there before the first toast, reads each new one
         out; an error is an alert of its own and is read at once. -->
    <TransitionGroup name="c-toast">
      <CToast
        v-for="toast in toasts"
        :key="toast.id"
        v-bind="{ ...toast, id: undefined, onClose: undefined }"
        @close="removeToast(toast.id)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
  /* Top right under the header, never over it; full width on a phone. */
  .c-toast-region {
    position: fixed;
    inset: var(--toast-top) 12px auto auto;
    z-index: var(--toast-z, 60);
    display: flex;
    flex-direction: column;
    gap: 12px;
    box-sizing: border-box;
    width: 400px;
    max-width: calc(100vw - 24px);
    pointer-events: none;
  }

  .c-toast-region > :deep(.c-toast) {
    pointer-events: auto;
  }

  @media (max-width: 767px) {
    .c-toast-region {
      right: 12px;
      left: 12px;
      width: auto;
    }
  }

  .c-toast-enter-active,
  .c-toast-leave-active,
  .c-toast-move {
    transition:
      opacity var(--dur-base) var(--ease-precise),
      transform var(--dur-base) var(--ease-precise);
  }

  .c-toast-enter-from {
    opacity: 0;
    transform: translateY(-8px);
  }

  .c-toast-leave-to {
    opacity: 0;
    transform: translateX(16px);
  }

  .c-toast-leave-active {
    position: absolute;
    right: 0;
    left: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-toast-enter-active,
    .c-toast-leave-active,
    .c-toast-move {
      transition: none;
    }
  }
</style>
