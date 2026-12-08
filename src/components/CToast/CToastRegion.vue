<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import {
    removeToast,
    toastDialog,
    toastPlacement,
    toasts,
    type ToastEntry,
  } from '../../composables/toastStore';
  import { useViewport } from '../../composables/useViewport';
  import CToast from './CToast.vue';

  // A stack at the top hangs 12 px under the page's header while the
  // header is in view, and 12 px under the window's top once it has
  // scrolled away: a fixed offset left a gap where the header used to be.
  // A stack at the bottom stands 12 px above the phone's bottom bar, or
  // above the window's bottom edge.
  const GAP = 12;
  const region = ref<HTMLElement | null>(null);

  // The window's edge the stack hangs from, and its side along that edge.
  const edge = computed(() =>
    toastPlacement.value.startsWith('bottom') ? 'bottom' : 'top',
  );
  const side = computed(() => {
    const placement = toastPlacement.value;

    return placement.endsWith('left')
      ? 'left'
      : placement.endsWith('right')
        ? 'right'
        : 'center';
  });

  // The app's phone layout, under `CLayout`'s `breakpoint`: the stack spans
  // the width there.
  const { isMobile } = useViewport();

  // The stack's distance from its edge, set from code.
  const inset = ref<number | null>(null);
  // Beside an open drawer: the stack's distance from the window's right
  // edge, or left edge.
  const right = ref<number | null>(null);
  const left = ref<number | null>(null);
  let frame = 0;
  // Where the stylesheet puts the stack with nothing of the page's to keep
  // clear of: `--toast-top` at the top on a page with no CLayout header.
  let tokenInset = 0;

  const px = (value: number | null): string | undefined =>
    value === null ? undefined : `${value}px`;
  const offsets = computed(() => ({
    [`--_${edge.value}`]: px(inset.value),
    '--_right': px(right.value),
    '--_left': px(left.value),
  }));

  // What the stack keeps clear of on the page: CLayout's whole header
  // slot (a banner above the CHeader included), and on a phone the
  // header's sheet opened under it (the stack goes under the sheet, not
  // over its controls) and the bottom bar. Their sizes are followed: a
  // banner closing, the sheet sliding open.
  const HEADER = '.c-layout__header';
  const SHEET = '.c-header__sheet';
  const BAR = '.c-layout__bottombar';
  let watchedHeader: Element | null = null;
  let watchedBar: Element | null = null;
  const pageSize =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => schedule());
  const headerContent =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => {
          watchSizes();
          schedule();
        });

  function watchSizes(): void {
    pageSize?.disconnect();

    for (const part of [
      watchedHeader,
      watchedHeader?.querySelector(SHEET),
      watchedBar,
    ]) {
      if (part) {
        pageSize?.observe(part);
      }
    }
  }

  function watchPage(header: Element | null, bar: Element | null): void {
    if (header === watchedHeader && bar === watchedBar) {
      return;
    }

    if (header !== watchedHeader) {
      headerContent?.disconnect();
      watchedHeader = header;

      if (header) {
        headerContent?.observe(header, { childList: true, subtree: true });
      }
    }

    watchedBar = bar;
    watchSizes();
  }

  // An open drawer, modal or command palette: the stack never covers its
  // panel where the window has room for both. At the top it never covers
  // the panel's head (a drawer's tabs included; a palette's search field),
  // as it never covers the page's header; at the bottom, its footer, where
  // the buttons are. Beside the panel, else past it (below it from the
  // top, above it from the bottom), else clear of its head or footer.
  const PANEL =
    ':scope > .c-drawer__panel, :scope > .c-modal__panel, :scope > .c-command-palette__panel';
  const HEAD =
    ':scope > .c-drawer__head, :scope > .c-drawer__tabs, :scope > .c-modal__head, :scope > .c-search-list > .c-search-list__search';
  const FOOT =
    ':scope > .c-drawer__footer, :scope > .c-modal__footer, :scope > .c-command-palette__foot';
  // Closing: the stack goes back to its place while the panel leaves.
  const LEAVING = '.c-drawer--leaving, .c-modal--leaving';
  let watchedDialog: HTMLDialogElement | null = null;
  // Measured as soon as a size changes, before the frame is drawn: a toast
  // arriving is placed before its first frame, not one frame late.
  const dialogSize =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          cancelAnimationFrame(frame);
          place();
        });
  const dialogContent =
    typeof MutationObserver === 'undefined'
      ? undefined
      : new MutationObserver(() => {
          watchDialog(watchedDialog);
          schedule();
        });

  function watchDialog(dialog: HTMLDialogElement | null): void {
    dialogSize?.disconnect();
    dialogContent?.disconnect();
    watchedDialog = dialog;

    if (!dialog) {
      return;
    }

    // Leaving is a class on the dialog; tabs and a footer come and go in
    // the panel. The panel's width follows a drag, its head the title.
    dialogContent?.observe(dialog, { attributeFilter: ['class'] });

    const panel = dialog.querySelector<HTMLElement>(PANEL);

    if (panel) {
      dialogContent?.observe(panel, { childList: true });
      dialogSize?.observe(panel);
      panel
        .querySelectorAll(`${HEAD}, ${FOOT}`)
        .forEach((part) => dialogSize?.observe(part));
    }

    // The stack's own height: whether it reaches a modal's panel.
    if (region.value) {
      dialogSize?.observe(region.value);
    }
  }

  // Where a part of the dialog is laid out in the window. Offsets leave
  // out transforms: a panel sliding in is measured where it will stop.
  function laidOut(
    part: HTMLElement,
    dialog: HTMLElement,
  ): { top: number; right: number; bottom: number; left: number } {
    const origin = dialog.getBoundingClientRect();
    let x = origin.left;
    let y = origin.top;

    for (
      let node: HTMLElement | null = part;
      node && node !== dialog;
      node = node.offsetParent as HTMLElement | null
    ) {
      const parent = node.offsetParent as HTMLElement | null;

      x += node.offsetLeft + (parent?.clientLeft ?? 0);
      y += node.offsetTop + (parent?.clientTop ?? 0);
    }

    return {
      top: y,
      left: x,
      right: x + part.offsetWidth,
      bottom: y + part.offsetHeight,
    };
  }

  interface Clear {
    inset: number | null;
    right: number | null;
    left: number | null;
  }

  const CLEAR: Clear = { inset: null, right: null, left: null };

  // Where the stack goes to keep clear of the open dialog, given its
  // distance from its edge (`from`); nothing when it is clear already.
  function clearOfDialog(from: number): Clear {
    const dialog = watchedDialog;
    const stack = region.value;
    const panel = dialog?.querySelector<HTMLElement>(PANEL);

    if (!dialog || !stack || !panel || dialog.matches(LEAVING)) {
      return CLEAR;
    }

    const { clientWidth: across, clientHeight: floor } =
      document.documentElement;
    // Measured from the stack's edge: a stack at the bottom sees the
    // window upside down, the panel's footer where a head would be.
    const fromEdge = (part: HTMLElement) => {
      const box = laidOut(part, dialog);

      return edge.value === 'bottom'
        ? { ...box, top: floor - box.bottom, bottom: floor - box.top }
        : box;
    };
    const box = fromEdge(panel);
    const width = stack.offsetWidth;
    const height = stack.offsetHeight;
    // Where the stack starts across the window; on a phone, where it spans
    // the width, each side gives the same.
    const start =
      side.value === 'left'
        ? GAP
        : side.value === 'right'
          ? across - GAP - width
          : (across - width) / 2;
    const covers =
      start < box.right &&
      start + width > box.left &&
      from < box.bottom &&
      from + height > box.top;

    if (!covers) {
      return CLEAR;
    }

    // Beside the panel, on whichever side has room; a stack in the middle
    // stands in the middle of that room.
    if (side.value !== 'left' && box.left - 2 * GAP >= width) {
      return {
        inset: null,
        right: across - box.left + GAP,
        left: side.value === 'center' ? GAP : null,
      };
    }

    if (side.value !== 'right' && across - box.right - 2 * GAP >= width) {
      return {
        inset: null,
        right: side.value === 'center' ? GAP : null,
        left: box.right + GAP,
      };
    }

    if (box.bottom + GAP + height <= floor - GAP) {
      return { ...CLEAR, inset: box.bottom + GAP };
    }

    const ends = [
      ...panel.querySelectorAll<HTMLElement>(
        edge.value === 'bottom' ? FOOT : HEAD,
      ),
    ].map((part) => fromEdge(part).bottom + GAP);

    // A stack too tall to fit past the head (or the footer) moves only as
    // far as keeps its last toast in the window: every toast stays
    // reachable. A panel with no footer: the stack stays where it was.
    return {
      ...CLEAR,
      inset: Math.max(from, Math.min(Math.max(...ends), floor - GAP - height)),
    };
  }

  function place(): void {
    frame = 0;

    const floor = document.documentElement.clientHeight;
    const header = document.querySelector(HEADER);
    const bar = document.querySelector(BAR);

    watchPage(header, bar);

    // The stack's distance from its edge that the page sets: under the
    // header slot (and the phone's sheet under it), above the bottom bar.
    let home: number | null = null;

    if (edge.value === 'bottom') {
      if (bar) {
        home = Math.max(0, floor - bar.getBoundingClientRect().top) + GAP;
      }
    } else if (header) {
      const sheet = header.querySelector(SHEET);
      const bottom = Math.max(
        header.getBoundingClientRect().bottom,
        sheet?.getBoundingClientRect().bottom ?? 0,
      );

      home = Math.max(0, bottom) + GAP;
    }

    if (home === null && inset.value === null && region.value) {
      const box = region.value.getBoundingClientRect();

      tokenInset = edge.value === 'bottom' ? floor - box.bottom : box.top;
    }

    const clear = clearOfDialog(home ?? tokenInset);

    inset.value = clear.inset ?? home;
    right.value = clear.right;
    left.value = clear.left;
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

  // The stack moved into an open dialog, or back out of it.
  watch(toastDialog, (dialog) => {
    watchDialog(dialog);
    schedule();
  });

  // Put elsewhere: measured afresh from its new place, once it is drawn
  // there with nothing set from code.
  watch(toastPlacement, () => {
    inset.value = null;
    right.value = null;
    left.value = null;
    cancelAnimationFrame(frame);
    frame = 0;
    schedule();
  });

  // Out of the flow while it leaves, where it was: a flex item taken out
  // with no offset would jump to the start of the stack. A stack at the
  // bottom is held from its foot, which stays put as the stack shrinks.
  function holdPlace(element: Element): void {
    const toast = element as HTMLElement;

    if (edge.value === 'bottom') {
      const stack = region.value?.clientHeight ?? 0;

      toast.style.bottom = `${stack - toast.offsetTop - toast.offsetHeight}px`;
    } else {
      toast.style.top = `${toast.offsetTop}px`;
    }
  }

  onMounted(() => {
    watchDialog(toastDialog.value);
    place();
    window.addEventListener('scroll', schedule, {
      passive: true,
      capture: true,
    });
    window.addEventListener('resize', schedule, { passive: true });
  });

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    pageSize?.disconnect();
    headerContent?.disconnect();
    dialogSize?.disconnect();
    dialogContent?.disconnect();
    window.removeEventListener('scroll', schedule, { capture: true });
    window.removeEventListener('resize', schedule);
  });
</script>

<template>
  <div
    ref="region"
    class="c-toast-region"
    :class="[
      `c-toast-region--${edge}`,
      `c-toast-region--${side}`,
      { 'c-toast-region--phone': isMobile },
    ]"
    :style="offsets"
    aria-live="polite"
    aria-relevant="additions"
  >
    <!-- One live region, there before the first toast, reads each new one
         out; an error is an alert of its own and is read at once. -->
    <TransitionGroup
      name="c-toast"
      @before-leave="holdPlace"
    >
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
  /* In a corner, or in the middle of the top or bottom edge: under the
     header, above the phone's bottom bar, never over them; full width on
     a phone. Without a CLayout header, `--toast-top` places a stack at
     the top. Beside an open drawer, or clear of an open dialog's head or
     footer (`--_top`, `--_bottom`, `--_right`, `--_left`, set from code).
     `--_edge` is its distance from its edge, `--_side` from its side;
     `--_from` is where a toast comes in from. */
  .c-toast-region {
    position: fixed;
    z-index: var(--toast-z);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    box-sizing: border-box;
    width: var(--toast-w);
    max-width: calc(100vw - 2 * var(--space-3));
    pointer-events: none;
  }

  .c-toast-region > :deep(.c-toast) {
    pointer-events: auto;
  }

  .c-toast-region--top {
    --_edge: var(--_top, var(--toast-top));
    --_from: translateY(calc(-100% - var(--_edge)));

    top: var(--_edge);
  }

  /* The newest is the one nearest the edge: at the bottom. */
  .c-toast-region--bottom {
    --_edge: var(
      --_bottom,
      calc(var(--space-3) + env(safe-area-inset-bottom, 0px))
    );
    --_from: translateY(calc(100% + var(--_edge)));

    bottom: var(--_edge);
    flex-direction: column-reverse;
  }

  .c-toast-region--right {
    --_side: var(--_right, var(--space-3));
    --_from: translateX(calc(100% + var(--_side)));

    right: var(--_side);
  }

  .c-toast-region--left {
    --_side: var(--_left, var(--space-3));
    --_from: translateX(calc(-100% - var(--_side)));

    left: var(--_side);
  }

  /* In the middle of the window, or of the room beside an open drawer. */
  .c-toast-region--center {
    right: var(--_right, 0px);
    left: var(--_left, 0px);
    margin-inline: auto;
  }

  /* The app's phone layout, under CLayout's `breakpoint` (set from code). */
  .c-toast-region--phone {
    right: var(--space-3);
    left: var(--space-3);
    width: auto;
    margin-inline: 0;
  }

  .c-toast-region--phone.c-toast-region--top {
    --_from: translateY(calc(-100% - var(--_edge)));
  }

  .c-toast-region--phone.c-toast-region--bottom {
    --_from: translateY(calc(100% + var(--_edge)));
  }

  /* A toast comes in from beyond the window's edge nearest it: the right
     or left edge for a corner, the top or bottom edge for the middle and
     on a phone. It comes over the ones beside it as they move to make
     room, and goes out the same way; the ones beside a leaving toast move
     over it. */
  .c-toast-enter-active {
    z-index: 1;
    transition:
      opacity var(--dur-slow) var(--ease-out-soft),
      transform var(--dur-slow) var(--ease-out-soft);
  }

  .c-toast-leave-active {
    position: absolute;
    right: 0;
    left: 0;
    z-index: -1;
    transition:
      opacity var(--dur-slow) var(--ease-precise),
      transform var(--dur-slow) var(--ease-precise);
  }

  .c-toast-move {
    transition: transform var(--dur-slow) var(--ease-out-soft);
  }

  .c-toast-enter-from,
  .c-toast-leave-to {
    opacity: 0;
    transform: var(--_from);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-toast-enter-active,
    .c-toast-leave-active,
    .c-toast-move {
      transition: none;
    }
  }
</style>
