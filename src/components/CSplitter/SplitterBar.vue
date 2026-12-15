<!--
  The bar after a panel of a `CSplitter`: the kit's resize edge, as a
  table column's, and the buttons that fold the panels beside it.
-->
<script setup lang="ts">
  import { computed, inject } from 'vue';
  import type { IconName } from '../../icons/registry';
  import CButton from '../CButton/CButton.vue';
  import ResizeHandle from '../resize/ResizeHandle.vue';
  import { SPLITTER_KEY } from './context';

  const props = defineProps<{
    /** The bar's position: 0 is the bar between the first two panels. */
    index: number;
  }>();

  const splitter = inject(SPLITTER_KEY)!;
  const state = computed(() => splitter.bar(props.index));
  const horizontal = computed(() => splitter.direction.value !== 'vertical');
  const icons = computed<Record<'start' | 'end', IconName>>(() =>
    horizontal.value
      ? { start: 'chevron-left', end: 'chevron-right' }
      : { start: 'chevron-up', end: 'chevron-down' },
  );

  function label(action: 'fold' | 'open'): string {
    return action === 'fold'
      ? splitter.words.value.collapse
      : splitter.words.value.expand;
  }
</script>

<template>
  <div
    class="c-splitter-bar"
    :class="[
      `c-splitter-bar--${horizontal ? 'horizontal' : 'vertical'}`,
      {
        'c-splitter-bar--dragging': splitter.resizing.value === index,
        'c-splitter-bar--folded': state.folded,
        [`c-splitter-bar--at-${state.edge}`]: state.edge,
      },
    ]"
  >
    <!-- The separator itself: dragged, or moved with the keys. Its
         children would be read as part of it, so the buttons are its
         siblings. -->
    <ResizeHandle
      class="c-splitter-bar__handle"
      :direction="horizontal ? 'horizontal' : 'vertical'"
      :disabled="!state.draggable"
      role="separator"
      :aria-orientation="horizontal ? 'vertical' : 'horizontal'"
      :aria-label="state.focusable ? splitter.words.value.resize : undefined"
      :aria-controls="state.focusable ? state.controls : undefined"
      :aria-valuenow="state.focusable ? state.now : undefined"
      :aria-valuemin="state.focusable ? state.min : undefined"
      :aria-valuemax="state.focusable ? state.max : undefined"
      :tabindex="state.focusable ? 0 : undefined"
      @drag-start="splitter.onBarDragStart(index)"
      @drag="(delta) => splitter.onBarDrag(index, delta)"
      @drag-end="splitter.onBarDragEnd"
      @step="(delta) => splitter.onBarStep(index, delta)"
      @home="splitter.onBarStep(index, -Infinity)"
      @end="splitter.onBarStep(index, Infinity)"
      @keydown="splitter.onBarKeydown(index, $event)"
      @dblclick="splitter.onBarDblclick(index)"
    />
    <!-- Out of the Tab order: on the keyboard, Enter on the bar does the
         same. -->
    <div
      v-if="state.start || state.end"
      class="c-splitter-bar__folds"
      :class="{
        'c-splitter-bar__folds--start': state.start && !state.end,
        'c-splitter-bar__folds--end': state.end && !state.start,
      }"
    >
      <CButton
        v-if="state.start"
        class="c-splitter-bar__fold c-splitter-bar__fold--start"
        variant="soft"
        size="xs"
        :icon="icons.start"
        :label="label(state.start)"
        tabindex="-1"
        @click="splitter.fold(index, 'start')"
      />
      <CButton
        v-if="state.end"
        class="c-splitter-bar__fold c-splitter-bar__fold--end"
        variant="soft"
        size="xs"
        :icon="icons.end"
        :label="label(state.end)"
        tabindex="-1"
        @click="splitter.fold(index, 'end')"
      />
    </div>
  </div>
</template>

<style scoped>
  /* No room of its own between the panels: its line is drawn over their
     edge, and its grip reaches over both. */
  .c-splitter-bar {
    --_grip: var(--splitter-grip);

    position: relative;
    z-index: 1;
    flex: 0 0 0;
  }

  .c-splitter-bar__handle {
    --_resize-line: var(--splitter-line);
    --_resize-active: var(--splitter-active);

    position: absolute;
  }

  .c-splitter-bar--horizontal .c-splitter-bar__handle {
    top: 0;
    bottom: 0;
    left: calc(-1 * var(--_grip) / 2);
    width: var(--_grip);
  }

  .c-splitter-bar--vertical .c-splitter-bar__handle {
    right: 0;
    left: 0;
    top: calc(-1 * var(--_grip) / 2);
    height: var(--_grip);
  }

  /* A finger's width where a finger is the pointer. */
  @media (pointer: coarse) {
    .c-splitter-bar {
      --_grip: var(--target-min);
    }
  }

  /* The buttons sit beside the line, in its middle, touching it: the one
     that moves the bar to the start on that side of the line, the other
     on the far side. Shown while the bar is hovered or focused, always
     while a panel beside it is folded (the way to open it again), and
     always on a screen with no hover. Hidden, they still take the
     pointer, so moving from the line onto one never makes it vanish. */
  .c-splitter-bar__folds {
    /* The lit line's width: the buttons meet its edges. */
    --_gap: var(--bw-accent);

    position: absolute;
    z-index: 1;
    display: flex;
    gap: var(--_gap);
    opacity: 0;
    transition: opacity var(--dur-fast) var(--ease-precise);
  }

  .c-splitter-bar--horizontal .c-splitter-bar__folds {
    top: 50%;
    left: 0;
    transform: translate(-50%, -50%);
  }

  .c-splitter-bar--vertical .c-splitter-bar__folds {
    top: 0;
    left: 50%;
    flex-direction: column;
    transform: translate(-50%, -50%);
  }

  /* One button: on its own side of the line. */
  .c-splitter-bar--horizontal .c-splitter-bar__folds--start {
    transform: translate(calc(-100% - var(--_gap) / 2), -50%);
  }

  .c-splitter-bar--horizontal .c-splitter-bar__folds--end {
    transform: translate(calc(var(--_gap) / 2), -50%);
  }

  .c-splitter-bar--vertical .c-splitter-bar__folds--start {
    transform: translate(-50%, calc(-100% - var(--_gap) / 2));
  }

  .c-splitter-bar--vertical .c-splitter-bar__folds--end {
    transform: translate(-50%, calc(var(--_gap) / 2));
  }

  /* At an end of the splitter, every panel on that side folded: the line
     moves inside it by half the grip, the buttons inside of the line. */
  .c-splitter-bar--horizontal.c-splitter-bar--at-start .c-splitter-bar__folds {
    transform: translate(calc(var(--_grip) / 2 + var(--_gap) / 2), -50%);
  }

  .c-splitter-bar--horizontal.c-splitter-bar--at-end .c-splitter-bar__folds {
    transform: translate(
      calc(-100% - var(--_grip) / 2 - var(--_gap) / 2),
      -50%
    );
  }

  .c-splitter-bar--vertical.c-splitter-bar--at-start .c-splitter-bar__folds {
    transform: translate(-50%, calc(var(--_grip) / 2 + var(--_gap) / 2));
  }

  .c-splitter-bar--vertical.c-splitter-bar--at-end .c-splitter-bar__folds {
    transform: translate(
      -50%,
      calc(-100% - var(--_grip) / 2 - var(--_gap) / 2)
    );
  }

  /* A narrow tab with a small arrow, square on the side that meets the
     line. */
  .c-splitter-bar__fold {
    min-width: 0;
    padding: 0;
  }

  .c-splitter-bar--horizontal .c-splitter-bar__fold {
    width: var(--splitter-fold-thin);
    height: var(--splitter-fold-long);
  }

  .c-splitter-bar--vertical .c-splitter-bar__fold {
    width: var(--splitter-fold-long);
    height: var(--splitter-fold-thin);
  }

  .c-splitter-bar--horizontal .c-splitter-bar__fold--start {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }

  .c-splitter-bar--horizontal .c-splitter-bar__fold--end {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  .c-splitter-bar--vertical .c-splitter-bar__fold--start {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }

  .c-splitter-bar--vertical .c-splitter-bar__fold--end {
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  /* A finger's width where a finger is the pointer. */
  @media (pointer: coarse) {
    .c-splitter-bar__fold {
      --splitter-fold-thin: var(--target-min);
    }
  }

  /* At an end of the splitter, every panel on that side folded: the grip
     stays inside it. */
  .c-splitter-bar--horizontal.c-splitter-bar--at-start .c-splitter-bar__handle {
    left: 0;
  }

  .c-splitter-bar--horizontal.c-splitter-bar--at-end .c-splitter-bar__handle {
    left: calc(-1 * var(--_grip));
  }

  .c-splitter-bar--vertical.c-splitter-bar--at-start .c-splitter-bar__handle {
    top: 0;
  }

  .c-splitter-bar--vertical.c-splitter-bar--at-end .c-splitter-bar__handle {
    top: calc(-1 * var(--_grip));
  }

  .c-splitter-bar:hover .c-splitter-bar__folds,
  .c-splitter-bar:has(:focus-visible) .c-splitter-bar__folds,
  .c-splitter-bar--folded .c-splitter-bar__folds {
    opacity: 1;
  }

  @media (hover: none) {
    .c-splitter-bar__folds {
      opacity: 1;
    }
  }

  /* Hidden while the bar is dragged. */
  .c-splitter-bar.c-splitter-bar--dragging .c-splitter-bar__folds {
    opacity: 0;
    pointer-events: none;
  }

  /* Its arrows point the way the bar goes, in a right-to-left page too. */
  .c-splitter-bar--horizontal .c-splitter-bar__fold:dir(rtl) :deep(svg) {
    transform: scaleX(-1);
  }
</style>
