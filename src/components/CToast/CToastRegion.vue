<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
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

  // On a phone the header's sheet opens under it: the stack goes under the
  // sheet, not over its controls. The sheet slides open, so its size is
  // followed while it is there.
  const SHEET = '.c-header__sheet';
  let watchedHeader: Element | null = null;
  const sheetSize =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => schedule());
  const headerContent =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => {
          watchSheet();
          schedule();
        });

  function watchSheet(): void {
    sheetSize?.disconnect();

    const sheet = watchedHeader?.querySelector(SHEET);

    if (sheet) {
      sheetSize?.observe(sheet);
    }
  }

  function watchHeader(header: Element | null): void {
    if (header === watchedHeader) {
      return;
    }

    headerContent?.disconnect();
    watchedHeader = header;

    if (header) {
      headerContent?.observe(header, { childList: true, subtree: true });
    }

    watchSheet();
  }

  function place(): void {
    frame = 0;

    const header = document.querySelector('.c-layout__header');

    watchHeader(header);

    if (!header) {
      top.value = null;

      return;
    }

    const sheet = header.querySelector(SHEET);
    const bottom = Math.max(
      header.getBoundingClientRect().bottom,
      sheet?.getBoundingClientRect().bottom ?? 0,
    );

    top.value = Math.max(0, bottom) + GAP;
  }

  function schedule(): void {
    frame ||= requestAnimationFrame(place);
  }

  // What a toast takes as props: not its id, key or close callback.
  // A toast that changes in place ("Saving…" → "Saved") is no addition to
  // the region, which reads additions only, and VoiceOver goes by its own
  // rules there: its new words are read out from a status of their own.
  const changed = ref('');
  const shown = new Map<number, string>();

  function wordsOf(toast: ToastEntry): string {
    return typeof toast.description === 'string'
      ? `${toast.title}. ${toast.description}`
      : toast.title;
  }

  watch(
    () => toasts.map((toast) => [toast.id, wordsOf(toast)] as const),
    (now) => {
      for (const [id, words] of now) {
        const before = shown.get(id);

        if (before !== undefined && before !== words) {
          changed.value = words;
        }
      }

      shown.clear();
      now.forEach(([id, words]) => shown.set(id, words));
    },
    { immediate: true },
  );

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
    sheetSize?.disconnect();
    headerContent?.disconnect();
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
  <span
    class="c-visually-hidden"
    role="status"
    >{{ changed }}</span
  >
</template>

<style scoped>
  /* Top right under the header, never over it; full width on a phone.
     Without a CLayout header, `--toast-top` places it. */
  .c-toast-region {
    position: fixed;
    inset: var(--toast-top) 12px auto auto;
    z-index: var(--toast-z);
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
