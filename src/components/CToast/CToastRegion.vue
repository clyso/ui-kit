<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue';
  import {
    removeToast,
    toasts,
    type ToastEntry,
  } from '../../composables/toastStore';
  import CToast from './CToast.vue';

  // The stack hangs 12 px under the page's header while the header is in
  // view, and 12 px under the window's top once it has scrolled away: a
  // fixed offset left a gap where the header used to be.
  const GAP = 12;
  const top = ref<number | null>(null);
  let frame = 0;

  function place(): void {
    frame = 0;

    const header = document.querySelector('.c-layout__header');

    top.value = header
      ? Math.max(0, header.getBoundingClientRect().bottom) + GAP
      : null;
  }

  function schedule(): void {
    frame ||= requestAnimationFrame(place);
  }

  // What a toast takes as props: not its id, key or close callback.
  function propsOf(
    toast: ToastEntry,
  ): Omit<ToastEntry, 'id' | 'key' | 'onClose'> {
    const { id: _id, key: _key, onClose: _onClose, ...rest } = toast;

    return rest;
  }

  onMounted(() => {
    place();
    window.addEventListener('scroll', schedule, {
      passive: true,
      capture: true,
    });
    window.addEventListener('resize', schedule, { passive: true });
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule, { capture: true });
    window.removeEventListener('resize', schedule);
  });
</script>

<template>
  <div
    class="c-toast-region"
    :style="top === null ? undefined : { top: `${top}px` }"
    aria-live="polite"
    aria-relevant="additions"
  >
    <!-- One live region, there before the first toast, reads each new one
         out; an error is an alert of its own and is read at once. -->
    <TransitionGroup name="c-toast">
      <CToast
        v-for="toast in toasts"
        :key="toast.id"
        v-bind="propsOf(toast)"
        @close="removeToast(toast.id)"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
  /* Top right under the header, never over it; full width on a phone.
     Without a CLayout header, `--toast-top` places it. */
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
