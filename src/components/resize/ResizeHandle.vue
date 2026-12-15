<!--
  The kit's resize edge: a table column's, a drawer's, the bar between a
  splitter's panels. It follows the pointer while held (the pointer is
  captured, so the drag goes on outside it), the arrow keys along its way,
  Home and End, and draws the line that lights up while it is hovered,
  focused or dragged. Its owner places it, sizes its grip, gives the
  line's colours (`--_resize-line` at rest, `--_resize-active` lit) and
  sets what it reads out: `role="separator"` and its values go on it as
  attributes.
-->
<script setup lang="ts">
  import { ref } from 'vue';

  const props = withDefaults(
    defineProps<{
      /**
       * The way it moves: `horizontal`, left and right, drawn as an upright
       * line; `vertical`, up and down, drawn as a flat one.
       */
      direction?: 'horizontal' | 'vertical';
      /** Drawn lit, as while dragged: its drag runs from another grip. */
      lit?: boolean;
      /** Neither dragged nor moved with the keys. It still lights up when focused. */
      disabled?: boolean;
    }>(),
    { direction: 'horizontal', lit: false, disabled: false },
  );

  const emit = defineEmits<{
    /** Pressed with the main button: a drag starts. */
    'drag-start': [event: PointerEvent];
    /** Moved while held: `delta` is how far from where it was pressed, in pixels, right or down positive. */
    drag: [delta: number, event: PointerEvent];
    /** Let go, or the drag was cancelled. */
    'drag-end': [];
    /** An arrow key along its way: `delta` is the step in pixels, right or down positive. */
    step: [delta: number];
    /** Home: to the smallest the owner allows. */
    home: [];
    /** End: to the largest the owner allows. */
    end: [];
  }>();

  // An arrow key moves the edge this far, wherever it is.
  const KEY_STEP = 16;

  const dragging = ref(false);
  let from = 0;

  function position(event: PointerEvent): number {
    return props.direction === 'vertical' ? event.clientY : event.clientX;
  }

  function onDown(event: PointerEvent): void {
    if (event.button !== 0 || props.disabled) {
      return;
    }

    // No text selection, and no scroll on a touch screen (`touch-action`).
    event.preventDefault();
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    from = position(event);
    dragging.value = true;
    emit('drag-start', event);
  }

  function onMove(event: PointerEvent): void {
    if (dragging.value) {
      emit('drag', position(event) - from, event);
    }
  }

  function onUp(): void {
    if (dragging.value) {
      dragging.value = false;
      emit('drag-end');
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    if (props.disabled) {
      return;
    }

    const [back, forth] =
      props.direction === 'vertical'
        ? ['ArrowUp', 'ArrowDown']
        : ['ArrowLeft', 'ArrowRight'];

    if (event.key === back || event.key === forth) {
      event.preventDefault();
      emit('step', event.key === forth ? KEY_STEP : -KEY_STEP);
    } else if (event.key === 'Home') {
      event.preventDefault();
      emit('home');
    } else if (event.key === 'End') {
      event.preventDefault();
      emit('end');
    }
  }
</script>

<template>
  <div
    class="c-resize-handle"
    :class="[
      `c-resize-handle--${direction}`,
      {
        'c-resize-handle--lit': lit || dragging,
        'c-resize-handle--disabled': disabled,
      },
    ]"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @lostpointercapture="onUp"
    @keydown="onKeydown"
  ></div>
</template>

<style scoped>
  /* Every rule is in `:where()`: the owner's own rules (where it sits,
     its cursor) win over these. */
  :where(.c-resize-handle) {
    outline: none;
    touch-action: none;
    user-select: none;
  }

  :where(.c-resize-handle--horizontal:not(.c-resize-handle--disabled)) {
    cursor: col-resize;
  }

  :where(.c-resize-handle--vertical:not(.c-resize-handle--disabled)) {
    cursor: row-resize;
  }

  /* The line, in the middle of the grip: a border, not a ground, so
     forced colours keep it. At rest it may stop short of the ends
     (`--_resize-inset`); hovered, focused or dragged, it runs the whole
     length, thickens and lights up. */
  :where(.c-resize-handle)::before {
    position: absolute;
    content: '';
    border: 0 solid var(--_resize-line, transparent);
    transition:
      inset var(--dur-fast) var(--ease-precise),
      border-width var(--dur-fast) var(--ease-precise),
      border-color var(--dur-fast) var(--ease-precise);
  }

  :where(.c-resize-handle--horizontal)::before {
    top: var(--_resize-inset, 0);
    bottom: var(--_resize-inset, 0);
    left: 50%;
    border-left-width: var(--bw-hair);
    transform: translateX(-50%);
  }

  :where(.c-resize-handle--vertical)::before {
    top: 50%;
    right: var(--_resize-inset, 0);
    left: var(--_resize-inset, 0);
    border-top-width: var(--bw-hair);
    transform: translateY(-50%);
  }

  :where(
    .c-resize-handle:not(.c-resize-handle--disabled):hover,
    .c-resize-handle:focus-visible,
    .c-resize-handle--lit
  )::before {
    border-color: var(--_resize-active, currentcolor);
  }

  :where(
    .c-resize-handle--horizontal:not(.c-resize-handle--disabled):hover,
    .c-resize-handle--horizontal:focus-visible,
    .c-resize-handle--horizontal.c-resize-handle--lit
  )::before {
    top: 0;
    bottom: 0;
    border-left-width: var(--bw-accent);
  }

  :where(
    .c-resize-handle--vertical:not(.c-resize-handle--disabled):hover,
    .c-resize-handle--vertical:focus-visible,
    .c-resize-handle--vertical.c-resize-handle--lit
  )::before {
    right: 0;
    left: 0;
    border-top-width: var(--bw-accent);
  }

  /* Transparent: forced colours draw it. */
  :where(.c-resize-handle:focus-visible) {
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
  }
</style>
