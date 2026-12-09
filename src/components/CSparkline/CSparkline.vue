<script setup lang="ts">
  import { computed, inject } from 'vue';
  import type { SVGAttributes } from 'vue';
  import { STAT_CARD_TYPE_KEY } from '../CStatCard/context';

  // Native attributes (`SVGAttributes`) go to its `<svg>`.
  interface Props extends /* @vue-ignore */ Omit<
    SVGAttributes,
    'color' | 'min' | 'max'
  > {
    /**
     * The readings, oldest first, evenly spaced. A `null` is a missing
     * reading: the line breaks there instead of inventing a value.
     */
    data: (number | null)[];

    /**
     * What the trend means — not which way it goes: rising lag is `error`.
     * Left out, a sparkline in a `CStatCard` follows the card's colour, and
     * one elsewhere is `neutral`.
     */
    color?: 'neutral' | 'info' | 'success' | 'warning' | 'error';

    /** A faint fill under the line: only for the one headline number of a card. */
    area?: boolean;

    /** The bottom of the scale. Left out, the lowest reading. */
    min?: number;

    /** The top of the scale (1 for a fraction). Left out, the highest reading. */
    max?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    color: undefined,
    area: false,
    min: undefined,
    max: undefined,
  });

  const cardType = inject(STAT_CARD_TYPE_KEY, undefined);

  const tone = computed(() => {
    if (props.color) {
      return props.color;
    }

    return cardType?.value ?? 'neutral';
  });

  // Drawn in a 100 × 100 box stretched to the element; the stroke keeps
  // its width however the box is stretched.
  const BOX = 100;

  const runs = computed(() => {
    const values = props.data.filter(
      (value): value is number => value !== null && Number.isFinite(value),
    );

    if (values.length === 0) {
      return [];
    }

    // A loop, not Math.min(...values): a long series would overflow the
    // call stack as arguments.
    let lowest = Infinity;
    let highest = -Infinity;

    for (const value of values) {
      lowest = Math.min(lowest, value);
      highest = Math.max(highest, value);
    }

    const low = props.min ?? lowest;
    // Never under `min`: readings all below it sit on the bottom.
    const high = props.max ?? Math.max(highest, low);
    const span = high - low || 1;
    const step = props.data.length > 1 ? BOX / (props.data.length - 1) : 0;
    const y = (value: number) =>
      BOX - ((Math.min(Math.max(value, low), high) - low) / span) * BOX;

    // Runs of consecutive readings, split at the gaps.
    const result: [number, number][][] = [];
    let run: [number, number][] = [];

    props.data.forEach((value, index) => {
      if (value === null || !Number.isFinite(value)) {
        if (run.length) {
          result.push(run);
        }

        run = [];

        return;
      }

      // Flat readings with no floor given: a level line across the middle.
      run.push([
        index * step,
        high === low && props.min === undefined ? BOX / 2 : y(value),
      ]);
    });

    if (run.length) {
      result.push(run);
    }

    // A lone reading is a short level stroke, not an invisible point.
    return result.map((points) =>
      points.length === 1
        ? [
            [Math.max(0, points[0]![0] - step / 2), points[0]![1]],
            [Math.min(BOX, points[0]![0] + step / 2 || BOX), points[0]![1]],
          ]
        : points,
    ) as [number, number][][];
  });

  const fmt = (n: number) => Number(n.toFixed(2));

  // Hidden from screen readers: the number beside it says the value, the
  // line only its shape.

  const lines = computed(() =>
    runs.value.map(
      (points) =>
        `M${points.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join(' L')}`,
    ),
  );

  const areas = computed(() =>
    runs.value.map((points) => {
      const first = points[0]!;
      const last = points.at(-1)!;

      return `M${fmt(first[0])} ${BOX} L${points
        .map(([x, y]) => `${fmt(x)} ${fmt(y)}`)
        .join(' L')} L${fmt(last[0])} ${BOX} Z`;
    }),
  );
</script>

<template>
  <svg
    class="c-sparkline"
    :class="`c-sparkline--${tone}`"
    :viewBox="`0 0 ${BOX} ${BOX}`"
    preserveAspectRatio="none"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="area">
      <path
        v-for="(d, index) in areas"
        :key="`area-${index}`"
        class="c-sparkline__area"
        :d="d"
      />
    </template>
    <path
      v-for="(d, index) in lines"
      :key="`line-${index}`"
      class="c-sparkline__line"
      :d="d"
    />
  </svg>
</template>

<style scoped>
  /* 24 px high by default, as wide as its box: 80 × 24 in a table cell;
     a stat card sizes it to its own band. */
  .c-sparkline {
    display: block;
    flex: 0 0 auto;
    width: 100%;
    height: var(--spark-h);
    overflow: visible;
  }

  .c-sparkline__line {
    fill: none;
    stroke: var(--_line);
    stroke-width: var(--spark-width, var(--spark-width-default));
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .c-sparkline__area {
    display: var(--spark-area-display, inline);
    fill: var(--_fill, var(--_line));
    stroke: none;
    opacity: var(--_fill-opacity, 0.1);
  }

  .c-sparkline--neutral {
    --_line: var(--spark-neutral);
  }

  .c-sparkline--info {
    --_line: var(--spark-info);
  }

  .c-sparkline--success {
    --_line: var(--spark-good);
    --_fill: var(--spark-good-fill);
    --_fill-opacity: var(--spark-good-fill-opacity, 0.1);
  }

  .c-sparkline--warning {
    --_line: var(--spark-warn);
  }

  .c-sparkline--error {
    --_line: var(--spark-bad);
  }
</style>
