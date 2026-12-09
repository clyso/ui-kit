<script setup lang="ts">
  import { nextTick, onMounted, onUpdated, ref, watch } from 'vue';

  // The readout a chart opens at a point: the library tooltip's look,
  // placed by the chart. It opens beside the point on the side with room,
  // and is measured once drawn so it never leaves the chart's box.
  const props = defineProps<{
    id: string;
    /** The point, in px from the chart's top-left corner. */
    x: number;
    y: number;
    /** The chart's box: the readout stays inside it. */
    width: number;
    height?: number;
    /** How far beside the point it opens, in px: past a cell's edge. */
    offset?: number;
    /** `below`: centred under the point instead of beside it. */
    place?: 'side' | 'below';
  }>();

  const el = ref<HTMLElement | null>(null);
  const spot = ref({ left: props.x, top: props.y });

  function place(): void {
    const box = el.value;

    if (!box) {
      return;
    }

    const w = box.offsetWidth;
    const h = box.offsetHeight;
    const gap = props.offset ?? 12;
    const room = props.width;
    let left: number;
    let top: number;

    if (props.place === 'below') {
      left = props.x - w / 2;
      top = props.y;
    } else {
      // Past the middle it opens to the left; either way it flips when
      // the other side has the room it lacks.
      const right = props.x + gap;
      const leftSide = props.x - gap - w;

      left = props.x > room / 2 ? leftSide : right;

      if (left < 0 && right + w <= room) {
        left = right;
      } else if (left + w > room && leftSide >= 0) {
        left = leftSide;
      }

      top = props.y - h / 2;
    }

    const next = {
      left: Math.round(Math.max(0, Math.min(left, room - w))),
      top: Math.round(
        props.height === undefined
          ? top
          : Math.max(0, Math.min(top, props.height - h)),
      ),
    };

    // Set only when it moves: setting re-renders, which measures again.
    if (next.left !== spot.value.left || next.top !== spot.value.top) {
      spot.value = next;
    }
  }

  onMounted(place);
  // New content (more rows, longer names) changes its size.
  onUpdated(place);
  watch(
    () => [props.x, props.y, props.width, props.height, props.offset],
    () => void nextTick(place),
  );
</script>

<template>
  <span
    :id="id"
    ref="el"
    class="c-chart-readout"
    role="tooltip"
    :style="{
      left: `${spot.left}px`,
      top: `${spot.top}px`,
      maxWidth: `${width}px`,
    }"
  >
    <slot></slot>
  </span>
</template>

<style>
  .c-chart-readout {
    position: absolute;
    z-index: 2;
    display: grid;
    gap: var(--space-1);
    box-sizing: border-box;
    width: max-content;
    min-width: min(var(--chart-readout-min-w), 100%);
    padding: var(--space-2) var(--space-3);
    font-family: var(--font-sans);
    font-size: var(--d-text-sm);
    line-height: 1.4;
    color: var(--tooltip-fg);
    pointer-events: none;
    background: var(--tooltip-bg);
    border: var(--tooltip-frame);
    border-radius: var(--tooltip-radius);
    box-shadow: var(--tooltip-shadow);
  }

  .c-chart-readout__row {
    display: grid;
    grid-template-columns: var(--chart-key-len) minmax(0, 1fr) auto;
    gap: var(--space-2);
    align-items: center;
  }

  .c-chart-readout__row > :nth-child(2) {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .c-chart-readout__val {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .c-chart-readout .c-chart-key {
    border-top-color: var(--chart-tip-1);
  }

  .c-chart-readout .c-chart-key--s2 {
    border-top-color: var(--chart-tip-2);
  }

  .c-chart-readout .c-chart-key--s3 {
    border-top-color: var(--chart-tip-3);
  }

  .c-chart-readout .c-chart-key--s4 {
    border-top-color: var(--chart-tip-4);
  }

  .c-chart-readout .c-chart-key--s5 {
    border-top-color: var(--chart-tip-5);
  }

  /* Forced colours keep a translucent ground: an opaque one, framed. */
  @media (forced-colors: active) {
    .c-chart-readout {
      background: Canvas;
      border: var(--bw-hair) solid CanvasText;
    }

    .c-chart-readout .c-chart-key {
      border-top-color: CanvasText;
    }

    .c-chart-readout .c-chart-key--s2 {
      border-top-style: dashed;
      border-top-color: Highlight;
    }

    .c-chart-readout .c-chart-key--s3 {
      border-top-style: dotted;
      border-top-color: LinkText;
    }

    .c-chart-readout .c-chart-key--s4 {
      border-top-style: dashed;
      border-top-color: CanvasText;
    }

    .c-chart-readout .c-chart-key--s5 {
      border-top-style: solid;
      border-top-color: Highlight;
    }
  }
</style>
