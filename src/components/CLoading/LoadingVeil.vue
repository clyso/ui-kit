<script setup lang="ts">
  import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
  import CSpinner from '../CSpinner/CSpinner.vue';

  // The spinner and its label over busy content, shared by CLoading and
  // CDataTable. The parent places it (absolute, over what is busy), dims
  // and disables the content, and decides when it is shown.

  const props = withDefaults(
    defineProps<{
      /** Drawn now: past the delay, and held for the minimum. */
      shown: boolean;

      /** Under the spinner, and read out. */
      label?: string;

      /** Read out when there is no `label`. */
      announce?: string;

      /** The spinner's and the label's size. */
      size?: 'sm' | 'md' | 'lg';
    }>(),
    {
      label: undefined,
      announce: 'Loading',
      size: 'md',
    },
  );

  // The spinner stands in the middle of the part of the block that is in
  // the window, and keeps `--loading-inset` from the block's edges: on a
  // tall block it follows the scroll, never at the window's edge.
  const veil = ref<HTMLElement | null>(null);
  const indicator = ref<HTMLElement | null>(null);
  const top = ref<number | null>(null);
  let frame = 0;

  function place(): void {
    frame = 0;

    const box = veil.value;
    const mark = indicator.value;

    if (!box || !mark) {
      return;
    }

    const rect = box.getBoundingClientRect();
    const inset = Number.parseFloat(getComputedStyle(box).paddingTop) || 0;
    const height = mark.offsetHeight;
    const from = Math.max(rect.top, 0);
    const to = Math.min(rect.bottom, window.innerHeight);
    const middle = (from + to) / 2 - rect.top - height / 2;

    top.value = Math.round(
      Math.min(
        Math.max(middle, inset),
        Math.max(inset, rect.height - inset - height),
      ),
    );
  }

  function schedule(): void {
    frame ||= requestAnimationFrame(place);
  }

  // The block changing size (its content arriving, a font loading) moves
  // the middle too.
  let observer: ResizeObserver | undefined;

  function listen(on: boolean): void {
    const method = on ? 'addEventListener' : 'removeEventListener';

    window[method]('scroll', schedule, { capture: true, passive: true });
    window[method]('resize', schedule, { passive: true });
    observer?.disconnect();
    observer = undefined;

    if (on && typeof ResizeObserver !== 'undefined' && veil.value) {
      observer = new ResizeObserver(schedule);
      observer.observe(veil.value);
    }
  }

  watch(
    () => props.shown,
    async (shown) => {
      if (typeof window === 'undefined') {
        return;
      }

      if (shown) {
        await nextTick();
        listen(true);
        place();
      } else {
        listen(false);
        top.value = null;
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);

    if (typeof window !== 'undefined') {
      listen(false);
    }
  });
</script>

<template>
  <!-- Always there, so a screen reader hears the text when it arrives. -->
  <span
    class="c-loading-veil__sr"
    role="status"
    >{{ shown ? (label ?? announce) : '' }}</span
  >
  <Transition name="c-loading-veil">
    <div
      v-if="shown"
      ref="veil"
      class="c-loading-veil"
      :class="`c-loading-veil--${size}`"
      aria-hidden="true"
    >
      <div
        ref="indicator"
        class="c-loading-veil__indicator"
        :style="top === null ? undefined : { top: `${top}px` }"
      >
        <CSpinner
          class="c-loading-veil__spinner"
          size="inherit"
        />
        <span
          v-if="label"
          class="c-loading-veil__label"
          >{{ label }}</span
        >
      </div>
    </div>
  </Transition>
</template>

<style scoped>
  /* Never a target: the content under it is inert already, and a wheel or
     a swipe over it still scrolls what holds it. Its size is what the
     indicator measures itself against. */
  /* Its padding is the inset the spinner keeps from the block's edges;
     the script reads it. */
  .c-loading-veil {
    position: absolute;
    inset: 0;
    z-index: 4;
    box-sizing: border-box;
    padding-block: var(--loading-inset);
    overflow: clip;
    pointer-events: none;
    container: c-loading-veil / size;
  }

  .c-loading-veil--sm {
    --_spinner: var(--loading-spinner-sm);
    --_label: var(--loading-label-sm);
  }

  .c-loading-veil--md {
    --_spinner: var(--loading-spinner-md);
    --_label: var(--loading-label-md);
  }

  .c-loading-veil--lg {
    --_spinner: var(--loading-spinner-lg);
    --_label: var(--loading-label-lg);
  }

  .c-loading-veil__spinner {
    font-size: var(--_spinner);
  }

  /* Kept in view when the middle of the frame is not: a block that starts
     low on the screen shows its spinner at the window's edge. */
  /* In the middle until placed: then in the middle of what is in view. */
  .c-loading-veil__indicator {
    position: absolute;
    top: 50%;
    left: 50%;
    translate: -50% 0;
    display: flex;
    flex-direction: column;
    gap: var(--loading-gap);
    align-items: center;
    max-width: calc(100% - 2 * var(--loading-inset));
    padding: var(--loading-indicator-pad);
    color: var(--loading-fg);
    background: var(--loading-indicator-bg);
    border: var(--loading-indicator-frame);
    border-radius: var(--loading-indicator-radius);
  }

  .c-loading-veil__label {
    max-width: 100%;
    font-family: var(--font-sans);
    font-size: var(--_label);
    font-weight: var(--loading-label-weight);
    line-height: var(--loading-label-lh);
    color: var(--loading-label-fg);
    text-align: center;
    overflow-wrap: anywhere;
  }

  /* A short block (a row of fields, a strip): the label goes, still read
     out by the status; shorter still, a smaller spinner, closer padding;
     one line of text, the smallest spinner and none. */
  @container c-loading-veil (height < 90px) {
    .c-loading-veil__label {
      display: none;
    }
  }

  @container c-loading-veil (height < 60px) {
    .c-loading-veil__indicator {
      padding: var(--loading-indicator-pad-sm);
    }

    .c-loading-veil__indicator .c-loading-veil__spinner {
      font-size: min(var(--_spinner), var(--spinner-size-md));
    }
  }

  /* One line of text: the spinner of a button, no padding. */
  @container c-loading-veil (height < 36px) {
    .c-loading-veil__indicator {
      padding: 0;
    }

    .c-loading-veil__indicator .c-loading-veil__spinner {
      font-size: min(var(--_spinner), var(--spinner-size-sm));
    }
  }

  .c-loading-veil__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-loading-veil-enter-active,
  .c-loading-veil-leave-active {
    transition: opacity var(--loading-fade) var(--ease-precise);
  }

  .c-loading-veil-enter-from,
  .c-loading-veil-leave-to {
    opacity: 0;
  }

  @media (forced-colors: active) {
    .c-loading-veil__indicator {
      color: CanvasText;
    }
  }
</style>
