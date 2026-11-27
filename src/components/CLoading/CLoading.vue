<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { provideBusy } from './busy';
  import LoadingVeil from './LoadingVeil.vue';
  import { useDelayedShow, useHeldFocus } from './useLoadingOverlay';

  interface Props {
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
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    label: undefined,
    showDelay: 200,
    size: 'md',
  });

  defineSlots<{
    /**
     * The block that gets busy: a card, a chart, a form. `CLoading` is a
     * block itself, as wide as its container: it wraps a block, never a
     * word or a button inside a line of text (a button has its own
     * `loading`).
     */
    default?: () => unknown;
  }>();

  const root = ref<HTMLElement | null>(null);
  const content = ref<HTMLElement | null>(null);

  const shown = useDelayedShow(
    () => props.loading,
    () => props.showDelay,
  );

  useHeldFocus(shown, content, root);

  // One spinner at a time: a busy block round this one draws its own.
  const outer = provideBusy(shown, content);
  const drawn = computed(() => shown.value && !outer?.busy.value);
</script>

<template>
  <div
    ref="root"
    class="c-loading"
    :class="{ 'c-loading--shown': shown }"
  >
    <!-- Busy is the content, not the root: some screen readers hold back a
         live region's news inside a busy subtree, and the status is here. -->
    <div
      ref="content"
      class="c-loading__content"
      :aria-busy="loading || undefined"
      :inert="shown || undefined"
    >
      <slot></slot>
    </div>
    <LoadingVeil
      :shown="drawn"
      :label="label"
      :size="size"
    />
  </div>
</template>

<style scoped>
  /* A grid of one cell, so the content fills the block when the block is
     stretched (a card in a grid row keeps its height). */
  .c-loading {
    position: relative;
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    min-width: 0;
  }

  .c-loading:focus {
    outline: none;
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
