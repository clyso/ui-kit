<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useOverlayTarget } from '../../composables/useOverlayLayer';
  import { useScrollLock } from '../../composables/useScrollLock';
  import { showModalOnTop } from '../../helpers/overlay';
  import { provideBusy } from './busy';
  import LoadingVeil from './LoadingVeil.vue';
  import { useDelayedShow, useHeldFocus } from './useLoadingOverlay';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The content is busy: being refreshed, saved, recomputed. It stays in
     * place, dimmed and out of reach (no clicks, no focus; a menu opened
     * from it closes), with a spinner over its middle; `aria-busy` is set
     * at once. For content that is not there yet, draw a `CSkeleton`
     * instead. Inside a `CLoading` that is busy, this one draws no spinner
     * of its own.
     */
    loading?: boolean;

    /**
     * What is happening, in a word or two ("Refreshing", "Saving"): read
     * out politely when the spinner appears, and shown under it in a block
     * at least 90 px tall (a shorter one shows the spinner alone). Left
     * out, nothing is written and a screen reader hears "Loading".
     */
    label?: string;

    /**
     * Milliseconds before the overlay appears: an answer faster than this
     * shows nothing. Once shown, it stays at least 300 ms. `0` shows it at
     * once.
     */
    showDelay?: number;

    /**
     * The spinner and its label: `sm` for a small card or a row of
     * fields, `md` (the default), `lg` for a whole page or panel. A short
     * block makes them smaller still.
     */
    size?: 'sm' | 'md' | 'lg';

    /**
     * The whole app is busy and nothing can be done meanwhile (a restore,
     * signing in, switching the cluster): the spinner covers the whole
     * window, over everything, modals included. The page under it dims,
     * stops scrolling and takes no clicks or focus; Esc does not close it.
     * Content in the default slot stays in place under it. Same delay and
     * minimum as over a block.
     */
    fullscreen?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    label: undefined,
    showDelay: 200,
    size: 'md',
    fullscreen: false,
  });

  defineSlots<{
    /**
     * The block that gets busy: a card, a chart, a form. `CLoading` is a
     * block itself, as wide as its container: it wraps a block, never a
     * word or a button inside a line of text (a button has its own
     * `loading`).
     *
     * `spinning` is true while this block's own spinner is drawn over it
     * (past the delay, held for its minimum): what the spinner would cover,
     * such as a number in the block's middle, can step aside.
     */
    default?: (props: { spinning: boolean }) => unknown;
    /**
     * In place of the spinner, an indicator of the app's own: a `CProgress`
     * with its percentage when the wait can be measured. Give it a width;
     * `label` still shows under it. It is read by a screen reader as it is,
     * where the spinner is hidden.
     */
    indicator?: () => unknown;
  }>();

  const root = ref<HTMLElement | null>(null);
  const content = ref<HTMLElement | null>(null);

  const shown = useDelayedShow(
    () => props.loading,
    () => props.showDelay,
  );

  // Over the block, not the window: the content dims and is held.
  const blockShown = computed(() => shown.value && !props.fullscreen);

  useHeldFocus(blockShown, content, root);

  // One spinner at a time: a busy block round this one draws its own.
  const outer = provideBusy(shown, content);
  const drawn = computed(() => blockShown.value && !outer?.busy.value);

  // The whole window: a modal dialog, so it sits in the top layer over
  // everything and the page under it is inert, with the focus kept inside.
  // It opens where the overlays around it open (a modal, a scoped theme).
  const overlayTarget = useOverlayTarget();
  const scroll = useScrollLock();
  const screen = ref<HTMLDialogElement | null>(null);
  // In the page while shown, and while its veil fades out.
  const screenRendered = ref(false);
  // The veil inside: drawn after the dialog is in the page, so it fades in.
  const screenDrawn = ref(false);
  const screenWanted = computed(() => props.fullscreen && shown.value);
  // The dialog is named by what the veil says: the label, or "Loading".
  const statusId = useId();

  function closeScreen(): void {
    screenDrawn.value = false;
    screen.value?.close();
    screenRendered.value = false;
    scroll.unlock();
  }

  watch(
    screenWanted,
    async (wanted) => {
      if (typeof document === 'undefined') {
        return;
      }

      if (!wanted) {
        // Fades out first, closed once gone; not open yet, closed now.
        if (screenDrawn.value && screen.value?.open) {
          screenDrawn.value = false;
        } else if (screenRendered.value) {
          closeScreen();
        }

        return;
      }

      screenRendered.value = true;
      await nextTick();

      if (!screenWanted.value) {
        closeScreen();

        return;
      }

      // Drawn before it opens, so its name is there when the focus moves
      // in; the fade starts on the next frame, when the dialog shows.
      screenDrawn.value = true;
      await nextTick();

      // Not wanted meanwhile: closed already.
      if (!screenWanted.value || !screen.value?.isConnected) {
        return;
      }

      if (!screen.value.open) {
        showModalOnTop(screen.value);
      }

      scroll.lock();
    },
    { immediate: true },
  );

  // Faded out: closed, unless it was wanted back meanwhile.
  function onScreenHidden(): void {
    if (!screenWanted.value) {
      closeScreen();
    }
  }

  // Esc is not a way out of a wait: the dialog would close behind the
  // model's back.
  function onScreenKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
    }
  }

  // Closed by the browser anyway (a phone's back gesture): back it comes.
  function onScreenClose(): void {
    if (screenWanted.value && screen.value?.isConnected && !screen.value.open) {
      showModalOnTop(screen.value);
    }
  }

  onBeforeUnmount(() => {
    // Closed before it goes, so the browser puts the focus back.
    screen.value?.close();
  });
</script>

<template>
  <div
    ref="root"
    class="c-loading"
    :class="{
      'c-loading--shown': blockShown,
      'c-loading--fullscreen': fullscreen,
    }"
  >
    <!-- Busy is the content, not the root: some screen readers hold back a
         live region's news inside a busy subtree, and the status is here. -->
    <div
      v-if="!fullscreen || $slots.default"
      ref="content"
      class="c-loading__content"
      :aria-busy="loading || undefined"
      :inert="blockShown || undefined"
    >
      <slot :spinning="fullscreen ? screenDrawn : drawn"></slot>
    </div>
    <LoadingVeil
      v-if="!fullscreen"
      :shown="drawn"
      :label="label"
      :size="size"
    >
      <template
        v-if="$slots.indicator"
        #indicator
      >
        <slot name="indicator"></slot>
      </template>
    </LoadingVeil>

    <Teleport
      :to="overlayTarget"
      defer
    >
      <dialog
        v-if="screenRendered"
        ref="screen"
        class="c-loading__screen"
        :aria-labelledby="statusId"
        @keydown="onScreenKeydown"
        @cancel.prevent
        @close="onScreenClose"
      >
        <LoadingVeil
          :status-id="statusId"
          :shown="screenDrawn"
          :label="label"
          :size="size"
          @after-leave="onScreenHidden"
        >
          <template
            v-if="$slots.indicator"
            #indicator
          >
            <slot name="indicator"></slot>
          </template>
        </LoadingVeil>
      </dialog>
    </Teleport>
  </div>
</template>

<style scoped>
  /* A grid of one cell, so the content fills the block when the block is
     stretched (a card in a grid row keeps its height). */
  .c-loading {
    position: relative;
    /* Its veil's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    min-width: 0;
  }

  .c-loading:focus {
    outline: none;
  }

  /* Over the window, the block itself is nothing: what it holds lays out
     as if it were not there. */
  .c-loading--fullscreen {
    display: contents;
  }

  /* The dialog is the window, see-through: the veil inside draws the dim. */
  .c-loading__screen {
    box-sizing: border-box;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    padding: 0;
    margin: 0;
    overflow: hidden;
    background: transparent;
    border: none;
  }

  .c-loading__screen:focus {
    outline: none;
  }

  .c-loading__screen::backdrop {
    background: transparent;
  }

  .c-loading__content {
    min-width: 0;
    transition:
      opacity var(--loading-fade) var(--ease-precise),
      filter var(--loading-fade) var(--ease-precise);
  }

  .c-loading--shown > .c-loading__content {
    opacity: var(--loading-dim);
    filter: blur(var(--loading-blur));
    user-select: none;
  }
</style>
