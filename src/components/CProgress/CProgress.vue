<script setup lang="ts">
  import { computed, useId, useSlots, type StyleValue } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { controlAttrs } from '../../helpers/attrs';
  import { hasContent } from '../../helpers/slots';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import { useLocale } from '../../i18n/useLocale';
  import CIcon from '../CIcon/CIcon.vue';

  // A class and a style go to the block a layout places; the rest — an
  // `aria-label` for a bar with no visible label, `aria-hidden`, a test
  // id — to the bar itself.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`HTMLAttributes`) go to the bar, the `<div>` with
  // `role="progressbar"`. `class` and `style` go to the block around it.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'color'> {
    /**
     * How far the work has got, from 0 to 100. When left out, the total is not
     * known: a short sliver runs along the track, and a screen reader hears
     * "busy" instead of zero.
     */
    percentage?: number;

    /**
     * The result when the work ends, or the state of a reading such as a quota
     * (`warning` when nearly full, `error` when full). The bar takes its
     * colour, its icon appears before the percentage, and a screen reader hears
     * its word (see `colorLabels`). The bar never sets it by itself, because it
     * has no thresholds; the app sets it from its own. A bar without a header
     * line (`flush` and no label) has no room for the icon, so the text around
     * it must say how the work ended.
     */
    color?: 'neutral' | 'success' | 'warning' | 'error';

    /**
     * The thickness of the bar: `xs` (2 px) on the edge of a row, a card or a
     * toast; `md` (4 px) in a list or a table cell; `lg` (8 px) for the main
     * operation of a page.
     */
    size?: 'xs' | 'md' | 'lg';

    /**
     * Shows that the work is still running: a moving shine runs over the filled
     * part. Turn it off when the work stops, so that a stalled job looks
     * stalled.
     */
    processing?: boolean;

    /** Gives the bar square ends, for a bar placed along an edge. */
    flush?: boolean;

    /**
     * What is in progress, or the reading ("412 GB of 500 GB"). It shows over
     * the bar on the left and is also the bar's accessible name.
     */
    label?: string;

    /**
     * Shows the percentage over the bar on the right ("48%"). Turn it off for a
     * bar on an edge (`flush`), which has no room for it. The `#info` slot can
     * show other text in its place.
     */
    showPercentage?: boolean;

    /**
     * What a screen reader hears for each `color`, after the percentage. When
     * left out, the locale's words for a job are used ("Done", "Warning" and
     * "Failed" in English). For a quota, pass your own words: `{ warning:
     * 'Nearly full', error: 'Full' }`.
     */
    colorLabels?: Partial<Record<'success' | 'warning' | 'error', string>>;

    /**
     * Splits the bar into this many segments, one per step ("step 3 of 5").
     * `percentage` fills the nearest whole number of segments, so step 3 of 5
     * is `60`. A screen reader hears the step (see `stepLabel`) instead of the
     * percentage. The percentage still shows over the bar; the `#info` slot can
     * show the step there instead. It needs a `percentage`: without one, the
     * sliver runs along the whole bar.
     */
    steps?: number;

    /**
     * What a screen reader hears as the value of a bar with `steps`, from the
     * number of filled steps and the total. When left out, the locale's text is
     * used ("Step 3 of 5" in English). The word for the colour follows it.
     */
    stepLabel?: (step: number, steps: number) => string;
  }

  const props = withDefaults(defineProps<Props>(), {
    percentage: undefined,
    color: 'neutral',
    size: 'md',
    processing: false,
    flush: false,
    label: undefined,
    showPercentage: true,
    colorLabels: () => ({}),
    steps: undefined,
    stepLabel: undefined,
  });

  defineSlots<{
    /**
     * Content over the bar on the right, in place of the percentage, such as
     * the real numbers ("412 / 847 GiB · 48%").
     */
    info?: () => unknown;
    /** Content under the bar, such as what is left ("~ 8 min remaining"). */
    note?: () => unknown;
  }>();

  const slots = useSlots();

  // Slots are not reactive: asked on every render.
  const has = (name: 'info' | 'note') => hasContent(slots[name]?.());

  const labelId = useId();

  // Attributes are not reactive: read on every render.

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

  const locale = useLocale();

  // The outcome, seen as an icon and heard as a word: not by colour alone.
  const outcome = computed(() =>
    props.color === 'neutral'
      ? undefined
      : {
          icon: STATUS_ICONS[props.color],
          word:
            props.colorLabels[props.color] ??
            locale.value.progress[props.color],
        },
  );

  // A bar in steps: how many segments, none when it is a plain bar, and
  // how many of them are filled.
  const stepCount = computed(() => {
    const steps = Number(props.steps);

    return known.value && Number.isFinite(steps) && steps >= 1
      ? Math.floor(steps)
      : 0;
  });

  const filledSteps = computed(() =>
    Math.round((stepCount.value * fill.value) / 100),
  );

  // The value as a screen reader hears it: the step, or the percentage with
  // the outcome's word; left to the browser for a plain bar.
  const valueText = computed(() => {
    const words: string[] = [];

    if (stepCount.value) {
      words.push(
        props.stepLabel
          ? props.stepLabel(filledSteps.value, stepCount.value)
          : locale.value.progress.step(
              String(filledSteps.value),
              String(stepCount.value),
            ),
      );
    } else if (outcome.value && known.value) {
      words.push(`${value.value}%`);
    }

    if (outcome.value) {
      words.push(outcome.value.word);
    }

    return words.length ? words.join(', ') : undefined;
  });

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
        v-if="outcome || has('info') || percentShown"
        class="c-progress__end"
      >
        <CIcon
          v-if="outcome"
          class="c-progress__outcome"
          :class="`c-progress__outcome--${color}`"
          :name="outcome.icon"
        />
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
      </span>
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
          'c-progress__track--steps': stepCount,
        },
      ]"
      role="progressbar"
      aria-valuemin="0"
      :aria-valuemax="stepCount || 100"
      :aria-valuenow="known ? (stepCount ? filledSteps : value) : undefined"
      :aria-valuetext="valueText"
      :aria-labelledby="
        ($attrs['aria-labelledby'] as string | undefined) ??
        (label ? labelId : undefined)
      "
    >
      <template v-if="stepCount">
        <i
          v-for="step in stepCount"
          :key="step"
          class="c-progress__step"
          :class="{ 'c-progress__step--filled': step <= filledSteps }"
        ></i>
      </template>
      <i
        v-else
        :style="known ? { width: `${fill}%` } : undefined"
      ></i>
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
    gap: var(--space-3);
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: var(--progress-head-gap);
    font-size: var(--d-text-sm);
  }

  .c-progress__label {
    min-width: 0;
    color: var(--progress-label-fg);
  }

  /* On the right, with or without a label. */
  /* The outcome's icon and the percentage, at the head's end. */
  .c-progress__end {
    display: flex;
    flex: none;
    gap: var(--space-1);
    align-items: center;
    margin-inline-start: auto;
  }

  .c-progress__outcome {
    --icon-size: var(--ico-sm);
  }

  .c-progress__outcome--success {
    color: var(--progress-success);
  }

  .c-progress__outcome--warning {
    color: var(--progress-warning);
  }

  .c-progress__outcome--error {
    color: var(--progress-error);
  }

  .c-progress__info {
    flex: none;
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
    --_h: var(--progress-h);
    --_fill: var(--progress-default);

    box-sizing: border-box;
    width: 100%;
    height: calc(var(--_h) + 2 * var(--progress-frame-w, 0px));
    overflow: hidden;
    background: var(--progress-track);
    border: var(--progress-frame, none);
    border-radius: var(--progress-radius, calc(var(--_h) / 2));
  }

  .c-progress__track--xs {
    --_h: var(--progress-h-xs);
  }

  .c-progress__track--lg {
    --_h: var(--progress-h-lg);
  }

  .c-progress__track--flush {
    border-radius: 0;
  }

  .c-progress__track > i {
    display: block;
    width: 0;
    height: 100%;
    background: var(--progress-fill, var(--_fill));
    /* Longer than the usual step between updates, at an even pace: a bar
       fed every half second moves on, never stop and go. */
    transition: width var(--progress-speed) var(--progress-ease);
  }

  .c-progress__track--success {
    --_fill: var(--progress-success);
  }

  .c-progress__track--warning {
    --_fill: var(--progress-warning);
  }

  .c-progress__track--error {
    --_fill: var(--progress-error);
  }

  /* In steps: a row of short tracks, each with the track's own ground,
     ends and frame; the filled ones take the fill. */
  .c-progress__track--steps {
    display: flex;
    gap: var(--space-1);
    overflow: visible;
    background: none;
    border: none;
    border-radius: 0;
  }

  .c-progress__track--steps > i {
    flex: 1;
    box-sizing: border-box;
    width: auto;
    min-width: 0;
    background: var(--progress-track);
    border: var(--progress-frame, none);
    border-radius: var(--progress-radius, calc(var(--_h) / 2));
    transition: background-color var(--progress-speed) var(--progress-ease);
  }

  .c-progress__track--steps > .c-progress__step--filled {
    background: var(--progress-fill, var(--_fill));
  }

  .c-progress__track--steps.c-progress__track--flush > i {
    border-radius: 0;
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

  /* In steps, only over the filled ones. */
  .c-progress__track--steps > i:not(.c-progress__step--filled)::after {
    display: none;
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

  /* Forced colours drop the fills: the track gets an edge and the bar the
     system's highlight; the outcome is its icon. */
  @media (forced-colors: active) {
    .c-progress__track {
      border: var(--bw-hair) solid CanvasText;
    }

    .c-progress__track > i {
      background: Highlight;
    }

    /* In steps, each segment has the edge; the empty ones stay empty. */
    .c-progress__track--steps {
      border: none;
    }

    .c-progress__track--steps > i {
      background: Canvas;
      border: var(--bw-hair) solid CanvasText;
    }

    .c-progress__track--steps > .c-progress__step--filled {
      background: Highlight;
    }
  }
</style>
