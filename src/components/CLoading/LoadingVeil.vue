<script setup lang="ts">
  import CSpinner from '../CSpinner/CSpinner.vue';

  // The spinner and its label over busy content, shared by CLoading and
  // CDataTable. The parent places it (absolute, over what is busy), dims
  // and disables the content, and decides when it is shown.

  withDefaults(
    defineProps<{
      /** Drawn now: past the delay, and held for the minimum. */
      shown: boolean;

      /** Under the spinner, and read out. */
      label?: string;

      /** Read out when there is no `label`. */
      announce?: string;
    }>(),
    {
      label: undefined,
      announce: 'Loading',
    },
  );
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
      class="c-loading-veil"
      aria-hidden="true"
    >
      <!-- A box as tall as the window at most, sticking to its top, so the
           spinner stays in the middle of what can be seen of a tall block. -->
      <div class="c-loading-veil__frame">
        <div class="c-loading-veil__indicator">
          <CSpinner
            class="c-loading-veil__spinner"
            size="lg"
          />
          <span
            v-if="label"
            class="c-loading-veil__label"
            >{{ label }}</span
          >
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
  /* Never a target: the content under it is inert already, and a wheel or
     a swipe over it still scrolls what holds it. Its size is what the
     indicator measures itself against. */
  .c-loading-veil {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    flex-direction: column;
    overflow: clip;
    pointer-events: none;
    container: c-loading-veil / size;
  }

  .c-loading-veil__frame {
    position: sticky;
    top: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: min(100%, var(--loading-frame-max-h));
    margin-block: auto;
  }

  /* Kept in view when the middle of the frame is not: a block that starts
     low on the screen shows its spinner at the window's edge. */
  .c-loading-veil__indicator {
    position: sticky;
    top: var(--loading-inset);
    bottom: var(--loading-inset);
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
    font-size: var(--d-text-base);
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
      width: var(--spinner-size-md);
      height: var(--spinner-size-md);
    }
  }

  /* One line of text: the spinner of a button, no padding. */
  @container c-loading-veil (height < 36px) {
    .c-loading-veil__indicator {
      padding: 0;
    }

    .c-loading-veil__indicator .c-loading-veil__spinner {
      width: var(--spinner-size-sm);
      height: var(--spinner-size-sm);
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
