<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId, warn, watch } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import type { ChartFormat, ChartLabels, LineSeries } from '../../types/chart';
  import ChartHead from '../charts/ChartHead.vue';
  import ChartReadout from '../charts/ChartReadout.vue';
  import ChartReadoutHead from '../charts/ChartReadoutHead.vue';
  import { CHART_LABELS } from '../charts/labels';
  import { largest, niceRange, smallest, stepFormat } from '../charts/scale';
  import { useWidth } from '../charts/useWidth';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  interface Props {
    /**
     * One to three lines, in a fixed colour order. More: one chart each —
     * past the third, series are not drawn and a dev warning says so.
     */
    series: LineSeries[];

    /** The x axis: one label per reading, as the reader knows the time ("14:00"). */
    xLabels: string[];

    /** The header: what, over what span, in what unit ("Throughput · 24 h · MiB/s"). */
    title?: string;

    /**
     * One sentence for screen readers: what the lines do. Left out, one is
     * written from the first and last readings of each series.
     */
    summary?: string;

    /** The plot's height in px. Left out: 200, or 240 from 600px wide. */
    height?: number;

    /**
     * The top of the y axis: a quota, a link's capacity. Never below the
     * highest reading; left out, a round number over it.
     */
    max?: number;

    /**
     * How values read on the axis and in the readout. Left out, numbers in
     * `locale` with as many decimals as the axis's steps need, large ones
     * short on the axis ("4 Mrd."); given, it is used as it is everywhere.
     */
    format?: ChartFormat;

    /** The language of the numbers; left out, the browser's. */
    locale?: string;

    /** The words the chart says, for translation. */
    labels?: Partial<ChartLabels>;

    /** Waiting for data: a skeleton at the chart's height, the header in place. */
    loading?: boolean;

    /** Shown in the chart's place when no series has a reading. */
    emptyText?: string;

    /**
     * A limit drawn across the plot as a dashed line: a quota, a link's
     * capacity, an alert level. In the series' unit.
     */
    threshold?: number;

    /** Names the threshold beside its value at the line's end ("Quota"). */
    thresholdText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    summary: undefined,
    height: undefined,
    max: undefined,
    format: undefined,
    locale: undefined,
    labels: () => ({}),
    loading: false,
    emptyText: 'No data for this range',
    threshold: undefined,
    thresholdText: undefined,
  });

  /**
   * The names of the series hidden from the legend. With two series or
   * more, a click on a legend entry hides or shows its series; the last
   * one shown stays.
   */
  const hidden = defineModel<string[]>('hidden', { default: () => [] });

  // A tag the browser does not take reads in its own language.
  const lang = computed(() => usableLocale(props.locale));

  // The chart's own box, there while loading too: the plot is drawn at
  // its width.
  const box = ref<HTMLElement | null>(null);
  const width = useWidth(box, 360);
  const readoutId = useId();

  const shown = computed(() => props.series.slice(0, 3));
  // The series drawn: each keeps its place, so its colour stays.
  const visible = computed(() =>
    shown.value
      .map((s, index) => ({ ...s, index }))
      .filter((s) => !hidden.value.includes(s.name)),
  );

  function toggleSeries(name: string): void {
    if (hidden.value.includes(name)) {
      hidden.value = hidden.value.filter((each) => each !== name);
    } else if (visible.value.length > 1) {
      hidden.value = [...hidden.value, name];
    }
  }

  watch(
    () => props.series.length,
    (given) => {
      if (given > 3) {
        warn(`CLineChart: shows at most 3 series; ${given} given.`);
      }
    },
    { immediate: true },
  );
  const count = computed(() =>
    Math.max(props.xLabels.length, ...shown.value.map((s) => s.data.length), 0),
  );
  const finite = (value: number | null | undefined): value is number =>
    typeof value === 'number' && Number.isFinite(value);
  const hasData = computed(() => shown.value.some((s) => s.data.some(finite)));

  // Never so low the plot has no room between its padding.
  const plotHeight = computed(() =>
    Math.max(80, props.height ?? (width.value >= 600 ? 240 : 200)),
  );

  // From 0, or below it for negative readings, to a round number over the
  // highest (or `max`).
  const ticks = computed(() => {
    const values = visible.value.flatMap((s) => s.data);
    // The threshold stays in view, above or below the readings.
    const limit = props.threshold;
    const highest = Math.max(largest(values), limit ?? -Infinity);

    return niceRange(
      Math.min(smallest(values), limit ?? Infinity),
      props.max !== undefined && props.max > highest ? props.max : highest,
    );
  });
  const low = computed(() => ticks.value[0]);
  const high = computed(() => ticks.value[ticks.value.length - 1]);

  // Without a `format` of the caller's, as many decimals as the steps need.
  const text = computed(() => ({ ...CHART_LABELS, ...props.labels }));
  // Very large numbers read short on the axis ("4B"), as the axis has
  // little room; the readout keeps them whole.
  // Three significant digits: a 1.25M gridline reads 1.25M, not 1.3M.
  const compact = computed(
    () =>
      new Intl.NumberFormat(lang.value, {
        notation: 'compact',
        maximumSignificantDigits: 3,
      }),
  );
  const axisFormat = computed(() => {
    if (props.format) {
      return props.format;
    }

    const step = ticks.value[1] - ticks.value[0];
    const plain = stepFormat(step, 0, lang.value);

    return Math.max(...ticks.value.map(Math.abs)) >= 1e6
      ? (value: number) => compact.value.format(value)
      : plain;
  });
  // A reading keeps two significant digits however small, and one more
  // place than the axis.
  const valueFormat = computed(() => {
    if (props.format) {
      return props.format;
    }

    const base = stepFormat(ticks.value[1] - ticks.value[0], 1, lang.value);

    return (value: number) => {
      const size = Math.abs(value);

      if (size > 0 && size < 1) {
        const places = Math.min(10, 1 - Math.floor(Math.log10(size)));

        return new Intl.NumberFormat(lang.value, {
          maximumFractionDigits: places,
        }).format(value);
      }

      return base(value);
    };
  });

  // Room for the widest y label on the left (mono, 10px: about 6px a
  // character), the x labels below, half a line's width on top; on the
  // right, room for the last reading's dot and its ring.
  const PAD = computed(() => ({
    left: Math.max(
      28,
      Math.ceil(
        Math.max(...ticks.value.map((tick) => axisFormat.value(tick).length)) *
          6.2,
      ) + 12,
    ),
    right: 6,
    top: 10,
    bottom: 26,
  }));
  // The run from the first reading to the last.
  const plotWidth = computed(
    () => width.value - PAD.value.left - PAD.value.right,
  );

  const x = (index: number) =>
    PAD.value.left +
    (count.value > 1
      ? (index / (count.value - 1)) * plotWidth.value
      : plotWidth.value / 2);
  const y = (value: number) => {
    const bottom = plotHeight.value - PAD.value.bottom;
    const span = high.value - low.value || 1;
    const clamped = Math.min(Math.max(value, low.value), high.value);

    return bottom - ((clamped - low.value) / span) * (bottom - PAD.value.top);
  };
  const zero = computed(() => y(Math.max(0, low.value)));

  // A line broken at every missing reading.
  function path(data: (number | null)[]): string {
    let d = '';
    let pen = false;

    data.forEach((value, index) => {
      if (!finite(value)) {
        pen = false;

        return;
      }

      d += `${pen ? 'L' : 'M'}${x(index).toFixed(1)} ${y(value).toFixed(1)} `;
      pen = true;
    });

    return d.trim();
  }

  // Readings with no neighbour draw no line: they get a dot instead.
  function singles(data: (number | null)[]): number[] {
    return data.flatMap((value, index) =>
      finite(value) && !finite(data[index - 1]) && !finite(data[index + 1])
        ? [index]
        : [],
    );
  }

  // The area under series 1, closed down to the axis run by run; none
  // while series 1 is hidden.
  const area = computed(() => {
    const data = visible.value[0]?.index === 0 ? visible.value[0].data : [];
    const base = zero.value.toFixed(1);
    const runs: string[] = [];
    let run: number[] = [];
    const close = () => {
      if (run.length > 1) {
        runs.push(
          `M${x(run[0]).toFixed(1)} ${base} ` +
            run
              .map(
                (i) => `L${x(i).toFixed(1)} ${y(data[i] as number).toFixed(1)}`,
              )
              .join(' ') +
            ` L${x(run[run.length - 1]).toFixed(1)} ${base} Z`,
        );
      }

      run = [];
    };

    data.forEach((value, index) => {
      if (!finite(value)) {
        close();
      } else {
        run.push(index);
      }
    });
    close();

    return runs.join(' ');
  });

  // The x labels that fit: every 1, 2, 3, 6, 12 or 24… readings (round
  // hours for hourly data), at least 96px apart and wide enough for the
  // first and last, which hang off one side of their point; the ends
  // always shown.
  const xTicks = computed(() => {
    const n = count.value;

    if (n === 0) {
      return [];
    }

    if (n === 1) {
      return [0];
    }

    // Labels as wide as their text (mono 10px), with room between them.
    // A loop, not a spread: a long series would overflow the stack.
    let longest = 0;

    for (const label of props.xLabels) {
      longest = Math.max(longest, label.length);
    }

    const labelWidth = longest * 6.2;
    // The first label starts at its point and the next is centred on its
    // own: they need a width and a half between them.
    const room = Math.max(96, labelWidth * 1.5 + 12);
    const gap = plotWidth.value / (n - 1);
    const every =
      [1, 2, 3, 6, 12, 24, 48, 96].find((step) => step * gap >= room) ??
      Math.ceil(room / gap);
    const picks: number[] = [];

    for (let i = 0; i < n; i += every) {
      picks.push(i);
    }

    // The last reading is labelled, in place of a label too close to it.
    // The last label ends at its point: beside the first, which starts at
    // its own, the two need two widths; beside a centred one, a width and a
    // half.
    const roomBefore = (pick: number) =>
      (pick === 0 ? labelWidth * 2 : labelWidth * 1.5) + 12;

    if (picks[picks.length - 1] !== n - 1) {
      if (
        picks.length > 1 &&
        (n - 1 - picks[picks.length - 1]) * gap <
          roomBefore(picks[picks.length - 1])
      ) {
        picks.pop();
      }

      // Too narrow for the first and the last side by side: the first only.
      if (
        (n - 1 - picks[picks.length - 1]) * gap >=
        roomBefore(picks[picks.length - 1])
      ) {
        picks.push(n - 1);
      }
    }

    return picks;
  });

  function anchor(index: number): 'start' | 'middle' | 'end' {
    if (count.value === 1) {
      return 'middle';
    }

    return index === 0 ? 'start' : index === count.value - 1 ? 'end' : 'middle';
  }

  const description = computed(() => {
    if (props.summary) {
      return props.summary;
    }

    const parts = visible.value.map((s) => {
      const values = s.data.filter(finite);

      return values.length
        ? text.value.lineRange(
            s.name,
            valueFormat.value(values[0]),
            valueFormat.value(values[values.length - 1]),
          )
        : text.value.lineEmpty(s.name);
    });

    return `${props.title ?? text.value.lineChart}: ${parts.join('; ')}.`;
  });

  // ── The crosshair ──

  const active = ref<number | null>(null);
  // What a screen reader hears as the arrows move the crosshair (not the
  // pointer: a reader moving a mouse hears nothing new).
  const spoken = ref('');
  let fromKeys = false;

  watch(count, (n) => {
    if (active.value !== null && active.value >= n) {
      active.value = n ? n - 1 : null;
    }
  });

  function nearest(event: PointerEvent): number {
    const rect = (event.currentTarget as SVGElement).getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * width.value;
    const span = plotWidth.value;
    const step = count.value > 1 ? span / (count.value - 1) : span;

    return Math.min(
      count.value - 1,
      Math.max(0, Math.round((px - PAD.value.left) / step)),
    );
  }

  function onPointer(event: PointerEvent): void {
    fromKeys = false;

    if (count.value) {
      active.value = nearest(event);
    }
  }

  // A mouse leaving clears the crosshair; a finger lifting does not, or a
  // tap would show nothing. The next tap elsewhere, or blur, clears it.
  function onLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      active.value = null;
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    const n = count.value;

    if (!n) {
      return;
    }

    const at = active.value;
    let next: number | null = at;

    switch (event.key) {
      case 'ArrowRight':
        next = at === null ? 0 : Math.min(n - 1, at + 1);
        break;

      case 'ArrowLeft':
        next = at === null ? n - 1 : Math.max(0, at - 1);
        break;

      case 'Home':
        next = 0;
        break;

      case 'End':
        next = n - 1;
        break;

      case 'Escape':
        // No crosshair: Esc is the page's (a modal around it closes).
        if (at === null) {
          return;
        }

        next = null;
        break;

      default:
        return;
    }

    event.preventDefault();

    // A key that moves nothing (→ at the end) is announced again, and
    // leaves nothing waiting for the next data.
    if (next === at) {
      announce();

      return;
    }

    fromKeys = true;
    active.value = next;
  }

  const readout = computed(() => {
    const index = active.value;

    if (index === null) {
      return null;
    }

    const points = visible.value.map((s) => ({
      name: s.name,
      series: s.index + 1,
      value: finite(s.data[index]) ? (s.data[index] as number) : null,
    }));
    const values = points
      .map((point) => point.value)
      .filter((value): value is number => value !== null);
    const middle = values.length
      ? y(values.reduce((sum, each) => sum + each, 0) / values.length)
      : plotHeight.value / 2;

    // The readout keeps itself inside the plot.
    return {
      index,
      label: props.xLabels[index] ?? '',
      points,
      x: x(index),
      y: middle,
    };
  });

  function announce(): void {
    spoken.value = readout.value ? readoutText(readout.value) : '';
  }

  // Announced once per key press: new data under a resting crosshair
  // does not repeat it.
  watch(readout, (value) => {
    if (fromKeys) {
      spoken.value = value ? readoutText(value) : '';
      fromKeys = false;
    }
  });

  // The build plays on first show only: a reload (loading, then data)
  // draws the lines at once.
  const built = ref(false);
  let builtTimer: ReturnType<typeof setTimeout> | undefined;

  onBeforeUnmount(() => clearTimeout(builtTimer));

  watch(
    () => hasData.value && !props.loading,
    (drawn) => {
      if (drawn && !built.value) {
        clearTimeout(builtTimer);
        builtTimer = setTimeout(() => (built.value = true), 650);
      }
    },
    { immediate: true },
  );

  function readoutText(r: NonNullable<typeof readout.value>): string {
    return `${r.label}: ${r.points
      .map(
        (p) =>
          `${p.name} ${p.value === null ? text.value.noReading : valueFormat.value(p.value)}`,
      )
      .join(', ')}`;
  }
</script>

<template>
  <div
    ref="box"
    class="c-line-chart"
    :class="{ 'c-line-chart--built': built }"
  >
    <ChartHead
      :title="title"
      :legend="shown.map((s) => s.name)"
      toggle
      :hidden="hidden"
      @toggle="toggleSeries"
    />

    <CSkeleton
      v-if="loading"
      :height="`${plotHeight}px`"
      :aria-label="text.loading"
    />

    <CResult
      v-else-if="!hasData"
      class="c-line-chart__empty"
      :style="{ minHeight: `${plotHeight}px` }"
      size="sm"
      icon="activity"
      :title="emptyText"
    />

    <div
      v-else
      class="c-line-chart__plot"
      tabindex="0"
      role="application"
      :aria-roledescription="text.lineRole"
      :aria-label="`${description} ${text.keysHint}`"
      :aria-describedby="readout ? readoutId : undefined"
      @keydown="onKeydown"
      @blur="active = null"
    >
      <svg
        :viewBox="`0 0 ${width} ${plotHeight}`"
        :width="width"
        :height="plotHeight"
        aria-hidden="true"
        @pointermove="onPointer"
        @pointerdown="onPointer"
        @pointerleave="onLeave"
      >
        <g class="c-line-chart__grid">
          <line
            v-for="tick in ticks"
            :key="tick"
            :x1="PAD.left"
            :x2="width"
            :y1="y(tick)"
            :y2="y(tick)"
          />
        </g>

        <g
          class="c-line-chart__axis"
          aria-hidden="true"
        >
          <text
            v-for="tick in ticks"
            :key="tick"
            :x="PAD.left - 6"
            :y="y(tick) + 3"
            text-anchor="end"
          >
            {{ axisFormat(tick) }}
          </text>
          <text
            v-for="index in xTicks"
            :key="`x${index}`"
            :x="x(index)"
            :y="plotHeight - 8"
            :text-anchor="anchor(index)"
          >
            {{ xLabels[index] }}
          </text>
        </g>

        <path
          v-if="area"
          class="c-line-chart__area"
          :d="area"
        />
        <g
          v-if="threshold !== undefined"
          class="c-line-chart__threshold"
        >
          <line
            :x1="PAD.left"
            :x2="PAD.left + plotWidth"
            :y1="y(threshold)"
            :y2="y(threshold)"
          />
          <text
            :x="PAD.left + plotWidth"
            :y="y(threshold) - 5"
            text-anchor="end"
          >
            {{
              thresholdText
                ? `${thresholdText} · ${valueFormat(threshold)}`
                : valueFormat(threshold)
            }}
          </text>
        </g>
        <template
          v-for="s in visible"
          :key="s.index"
        >
          <path
            class="c-line-chart__line"
            :class="`c-line-chart__line--s${s.index + 1}`"
            :d="path(s.data)"
          />
          <circle
            v-for="at in singles(s.data)"
            :key="`p${at}`"
            class="c-line-chart__point"
            :class="`c-line-chart__dot--s${s.index + 1}`"
            :cx="x(at)"
            :cy="y(s.data[at] as number)"
            r="2.5"
          />
        </template>

        <template v-if="readout">
          <line
            class="c-line-chart__cross"
            :x1="readout.x"
            :x2="readout.x"
            :y1="PAD.top"
            :y2="plotHeight - PAD.bottom"
          />
          <template
            v-for="point in readout.points"
            :key="point.series"
          >
            <circle
              v-if="point.value !== null"
              class="c-line-chart__dot"
              :class="`c-line-chart__dot--s${point.series}`"
              :cx="readout.x"
              :cy="y(point.value)"
              r="3.5"
            />
          </template>
        </template>
      </svg>

      <ChartReadout
        v-if="readout"
        :id="readoutId"
        :x="readout.x"
        :y="readout.y"
        :width="width"
        :height="plotHeight"
      >
        <ChartReadoutHead>{{ readout.label }}</ChartReadoutHead>
        <span
          v-for="point in readout.points"
          :key="point.series"
          class="c-chart-readout__row"
        >
          <span
            class="c-chart-key"
            :class="`c-chart-key--s${point.series}`"
          ></span>
          <span>{{ point.name }}</span>
          <span class="c-chart-readout__val">{{
            point.value === null ? '—' : valueFormat(point.value)
          }}</span>
        </span>
      </ChartReadout>
    </div>

    <!-- Outside the image, whose inside a reader does not go into. -->
    <span
      class="c-line-chart__spoken"
      aria-live="polite"
      >{{ spoken }}</span
    >
  </div>
</template>

<style scoped>
  .c-line-chart {
    min-width: 0;
  }

  .c-line-chart__plot {
    position: relative;
    width: 100%;
    border-radius: var(--radius-sm);
    outline: none;
  }

  .c-line-chart__plot:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-line-chart__plot svg {
    display: block;
    max-width: 100%;
    overflow: visible;
    touch-action: pan-y;
  }

  .c-line-chart__grid line {
    stroke: var(--chart-grid);
    stroke-width: 1;
  }

  .c-line-chart__axis text {
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    fill: var(--chart-axis-fg);
  }

  .c-line-chart__line {
    fill: none;
    stroke: var(--chart-series-1);
    stroke-width: var(--chart-line-w);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .c-line-chart__line--s2 {
    stroke: var(--chart-series-2);
  }

  .c-line-chart__line--s3 {
    stroke: var(--chart-series-3);
    stroke-dasharray: var(--chart-s3-dash);
  }

  .c-line-chart__area {
    fill: var(--chart-series-1);
    stroke: none;
    opacity: var(--chart-area-opacity);
  }

  /* A limit across the plot: dashed, its value at the end. */
  .c-line-chart__threshold line {
    stroke: var(--chart-threshold);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }

  .c-line-chart__threshold text {
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    fill: var(--chart-threshold-fg);
  }

  .c-line-chart__cross {
    stroke: var(--chart-cross);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }

  .c-line-chart__point {
    fill: var(--chart-series-1);
  }

  /* Read out to screen readers only. */
  .c-line-chart__spoken {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-line-chart__dot {
    fill: var(--chart-series-1);
    stroke: var(--chart-dot-ring);
    stroke-width: 1.5;
  }

  .c-line-chart__dot--s2 {
    fill: var(--chart-series-2);
  }

  .c-line-chart__dot--s3 {
    fill: var(--chart-series-3);
  }

  /* Built once on first show, left to right; new data swaps in place. */
  .c-line-chart__line,
  .c-line-chart__area {
    animation: c-chart-wipe 600ms var(--ease-precise) both;
  }

  @keyframes c-chart-wipe {
    from {
      clip-path: inset(0 100% 0 0);
    }

    to {
      clip-path: inset(0 0 0 0);
    }
  }

  .c-line-chart--built .c-line-chart__line,
  .c-line-chart--built .c-line-chart__area {
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .c-line-chart__line,
    .c-line-chart__area {
      animation: none;
    }
  }

  /* Forced colours leave strokes as drawn, which may vanish on the
     system's ground: the series in system colours, told by their dashes. */
  @media (forced-colors: active) {
    .c-line-chart__line,
    .c-line-chart__dot,
    .c-line-chart__point {
      stroke: CanvasText;
    }

    .c-line-chart__dot,
    .c-line-chart__point {
      fill: CanvasText;
    }

    .c-line-chart__line--s2 {
      stroke: Highlight;
      stroke-dasharray: 6 3;
    }

    .c-line-chart__dot--s2 {
      fill: Highlight;
    }

    .c-line-chart__line--s3 {
      stroke: LinkText;
      stroke-dasharray: 2 3;
    }

    .c-line-chart__dot--s3 {
      fill: LinkText;
    }

    .c-line-chart__area {
      display: none;
    }
  }
</style>
