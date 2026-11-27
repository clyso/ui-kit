<script setup lang="ts">
  import { computed, useId, useSlots, type StyleValue } from 'vue';
  import { controlAttrs } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';

  // A class and a style go to the block a layout places; the rest — an
  // `aria-label` for a bar with no visible label, `aria-hidden`, a test
  // id — to the bar itself.
  defineOptions({ inheritAttrs: false });

  interface Props {
    /**
     * How far along, 0 to 100. Left out, the total is not known: a sliver
     * runs along the track, and a screen reader hears "busy", not zero.
     */
    percentage?: number;

    /** The outcome once the work ends; the bar takes its colour. */
    color?: 'neutral' | 'success' | 'warning' | 'error';

    /** `xs` (2 px) on the edge of a row, a card or a toast; `lg` (8 px) for a page's main operation. */
    size?: 'xs' | 'md' | 'lg';

    /** Still moving at this value: a sheen runs over the filled part, so a stalled bar looks stalled. */
    processing?: boolean;

    /** Square ends, for a bar laid on an edge. */
    flush?: boolean;

    /** What is in progress, over the bar on the left; also the bar's accessible name. */
    label?: string;

    /**
     * The percentage over the bar on the right ("48%"). Off for a bar on an
     * edge (`flush`), which has no room for it; `#info` takes its place.
     */
    showPercentage?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    percentage: undefined,
    color: 'neutral',
    size: 'md',
    processing: false,
    flush: false,
    label: undefined,
    showPercentage: true,
  });

  defineSlots<{
    /** Over the bar on the right, in place of the percentage: the raw numbers ("412 / 847 GiB · 48%"). */
    info?: () => unknown;
    /** Under the bar: what is left ("~ 8 min remaining"). */
    note?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'info' | 'note') => hasContent(slots[name]?.());

  const labelId = useId();

  // Attributes are not reactive: read on every render.
  function barAttrs(attrs: Record<string, unknown>): Record<string, unknown> {
    const { class: _class, style: _style, ...rest } = attrs;

    return rest;
  }

  const known = computed(() => props.percentage !== undefined);

  // The bar's fill, exact: a whole percent is a 4 px step on a wide bar,
  // and a countdown would move in jumps.
  const fill = computed(() => {
    const percentage = Number(props.percentage);

    return Number.isFinite(percentage)
      ? Math.min(100, Math.max(0, percentage))
      : 0;
  });

  // What a screen reader hears: a whole percent.
  const value = computed(() => Math.round(fill.value));

  // The percentage over the bar, unless `#info` says more or the bar lies
  // on an edge.
  const percentShown = computed(
    () => props.showPercentage && known.value && !props.flush,
  );
</script>

<template>
  <div
    class="c-progress"
    :class="$attrs.class"
    :style="$attrs.style as StyleValue"
  >
    <div
      v-if="label || has('info') || percentShown"
      class="c-progress__head"
    >
      <span
        v-if="label"
        :id="labelId"
        class="c-progress__label"
        >{{ label }}</span
      >
      <span
        v-if="has('info')"
        class="c-progress__info"
        ><slot name="info"></slot
      ></span>
      <span
        v-else-if="percentShown"
        class="c-progress__info"
        aria-hidden="true"
        >{{ value }}%</span
      >
    </div>

    <div
      v-bind="controlAttrs($attrs)"
      class="c-progress__track"
      :class="[
        `c-progress__track--${size}`,
        `c-progress__track--${color}`,
        {
          'c-progress__track--indeterminate': !known,
          'c-progress__track--processing': processing && known,
          'c-progress__track--flush': flush,
        },
      ]"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="known ? value : undefined"
      :aria-labelledby="label ? labelId : undefined"
    >
      <i :style="known ? { width: `${fill}%` } : undefined"></i>
    </div>

    <div
      v-if="has('note')"
      class="c-progress__note"
    >
      <slot name="note"></slot>
    </div>
  </div>
</template>

<style scoped>
  .c-progress {
    min-width: 0;
    font-family: var(--font-sans);
  }

  .c-progress__head {
    display: flex;
    gap: 12px;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: var(--d-text-sm);
  }

  .c-progress__label {
    min-width: 0;
    color: var(--progress-label-fg);
  }

  /* On the right, with or without a label. */
  .c-progress__info {
    flex: none;
    margin-inline-start: auto;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    color: var(--progress-label-fg);
  }

  .c-progress__note {
    margin-top: var(--space-1);
    font-size: var(--fs-tiny);
    color: var(--progress-note-fg);
  }

  /* The only real variant is the height. */
  .c-progress__track {
    --_h: 4px;

    box-sizing: border-box;
    width: 100%;
    height: calc(var(--_h) + 2 * var(--progress-frame-w, 0px));
    overflow: hidden;
    background: var(--progress-track);
    border: var(--progress-frame, none);
    border-radius: var(--progress-radius, calc(var(--_h) / 2));
  }

  .c-progress__track--xs {
    --_h: 2px;
  }

  .c-progress__track--lg {
    --_h: 8px;
  }

  .c-progress__track--flush {
    border-radius: 0;
  }

  .c-progress__track > i {
    display: block;
    width: 0;
    height: 100%;
    background: var(--progress-fill, var(--progress-default));
    /* Longer than the usual step between updates, at an even pace: a bar
       fed every half second moves on, never stop and go. */
    transition: width var(--progress-speed) var(--progress-ease);
  }

  .c-progress__track--success > i {
    background: var(--progress-fill, var(--progress-success));
  }

  .c-progress__track--warning > i {
    background: var(--progress-fill, var(--progress-warning));
  }

  .c-progress__track--error > i {
    background: var(--progress-fill, var(--progress-error));
  }

  .c-progress__track--indeterminate > i {
    width: 30%;
    animation: c-progress-indeterminate 1.4s ease-in-out infinite;
  }

  /* Still moving: a wave runs over the filled part, in a colour that shows
     on the fill (dark over lime, light over olive). */
  .c-progress__track--processing > i {
    position: relative;
    overflow: hidden;
  }

  .c-progress__track--processing > i::after {
    position: absolute;
    inset: 0;
    width: 40%;
    content: '';
    background: linear-gradient(
      90deg,
      transparent,
      var(--progress-sheen),
      transparent
    );
    animation: c-progress-sheen 1.6s ease-in-out infinite;
    opacity: var(--progress-sheen-opacity, 1);
  }

  @keyframes c-progress-indeterminate {
    from {
      transform: translateX(-100%);
    }

    to {
      transform: translateX(400%);
    }
  }

  @keyframes c-progress-sheen {
    from {
      transform: translateX(-100%);
    }

    to {
      transform: translateX(250%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-progress__track--processing > i::after {
      opacity: 0.35;
      animation: none;
    }

    /* A bar that stops reads as a value (a still 30% fill). It keeps going,
       slower and in steps, as the spinner does; the !important beats the
       blanket freeze in density.css. */
    .c-progress__track--indeterminate > i {
      animation-duration: 3s !important;
      animation-timing-function: steps(6, end) !important;
      animation-iteration-count: infinite !important;
    }
  }
</style>
