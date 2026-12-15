<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    ref,
    toRaw,
    toRef,
    useId,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import type { ChartFormat, ChartLabels, LineSeries } from '../../types/chart';
  import ChartHead from '../charts/ChartHead.vue';
  import ChartReadout from '../charts/ChartReadout.vue';
  import ChartReadoutHead from '../charts/ChartReadoutHead.vue';
  import { useChartLabels } from '../charts/labels';
  import { niceRange, stepFormat } from '../charts/scale';
  import { useChartCursor } from '../charts/sync';
  import {
    BREAK,
    lowerBound,
    nearestIndex,
    thin,
    upperBound,
  } from '../charts/thin';
  import { readingTime, timeTicks } from '../charts/time';
  import { useFillHeight } from '../charts/useFillHeight';
  import { useWidth } from '../charts/useWidth';
  import CButton from '../CButton/CButton.vue';
  import CLoading from '../CLoading/CLoading.vue';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'hidden'
  > {
    /**
     * The lines to draw, one to five, each with a `name` and its readings in
     * `data`. The lines get their colours in a fixed order. If you have more
     * series, combine the smallest into one "Other" series or split them
     * across several charts: series after the fifth are not drawn, and a
     * warning in development says so.
     */
    series: LineSeries[];

    /**
     * The labels along the x axis, one per reading, written the way the
     * reader knows the time ("14:00"). Leave it out when you pass
     * `timestamps`.
     */
    xLabels?: string[];

    /**
     * Turns the x axis into a time axis, in place of `xLabels`. Give one
     * time per reading, in milliseconds (`Date.getTime()`), oldest first.
     * Each reading is placed at its time, and the axis picks ticks that fit
     * (from seconds to years), written in `locale` and the browser's time
     * zone. The user can then zoom into a period (`v-model:zoom`).
     */
    timestamps?: number[];

    /**
     * The heading above the chart. Say what is shown, over what period and
     * in which unit, for example "Throughput · 24 h · MiB/s".
     */
    title?: string;

    /**
     * One sentence that tells screen-reader users what the lines show. When
     * left out, the chart writes one from the first and the last reading of
     * each line.
     */
    summary?: string;

    /**
     * The height of the plot in pixels, at least 80. When left out, 200, or
     * 240 when the chart is 600 px wide or more.
     */
    height?: number;

    /**
     * The plot takes the height its container leaves it, such as a card in
     * a `CDashboard` block: it grows and shrinks with the block, under the
     * title and the legend however many lines they take. `height` is then
     * ignored. The container's height must not depend on the chart.
     */
    fill?: boolean;

    /**
     * The top of the y axis, such as a quota or the capacity of a link. It
     * is used only when it is above the highest reading. When left out, the
     * axis ends at a round number above the highest reading.
     */
    max?: number;

    /**
     * Turns a value into the text shown on the axis and in the readout.
     * When left out, numbers are written for `locale` with as many decimals
     * as the steps of the axis need, and very large numbers are shortened
     * on the axis ("4 Mrd." in German). When given, it is used everywhere as
     * it is.
     */
    format?: ChartFormat;

    /**
     * The language used to write numbers and times, as a language tag such
     * as `de`. When left out, the app's language (the `code` of its locale)
     * is used; when the app has set no locale, the browser's language.
     */
    locale?: string;

    /**
     * Replaces some of the chart's built-in words, such as what a screen
     * reader hears, with your own. The words you leave out come from the
     * current locale.
     */
    labels?: Partial<ChartLabels>;

    /**
     * Shows that data is loading. When there are no readings yet, a grey
     * placeholder as tall as the chart stands in its place under the title.
     * When lines are already on screen, as during a refresh, they stay in
     * place under a spinner, dimmed and out of reach of the mouse and the
     * keyboard, so the chart keeps its height. As in `CLoading`, the
     * spinner appears after 200 ms and stays for at least 300 ms.
     */
    loading?: boolean;

    /**
     * The text shown in the chart's place when no series has a reading (on
     * a time axis: none in the zoomed period). When left out, the locale's
     * text ("No data for this range" in English).
     */
    emptyText?: string;

    /**
     * Draws a dashed line across the plot at this value to mark a limit,
     * such as a quota, the capacity of a link or an alert level. Give it in
     * the same unit as the series. The y axis always stretches to show it.
     */
    threshold?: number;

    /**
     * A name for the threshold, shown next to its value at the end of the
     * line ("Quota").
     */
    thresholdText?: string;

    /**
     * Charts with the same `group` share one cursor, as on a dashboard:
     * pointing at 14:00 on one chart shows 14:00 on the others. Charts on a
     * time axis meet at the nearest reading; charts on `xLabels` meet at the
     * same label.
     */
    group?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    xLabels: () => [],
    timestamps: undefined,
    title: undefined,
    summary: undefined,
    height: undefined,
    fill: false,
    max: undefined,
    format: undefined,
    locale: undefined,
    labels: () => ({}),
    loading: false,
    emptyText: undefined,
    threshold: undefined,
    thresholdText: undefined,
    group: undefined,
  });

  /**
   * The names of the hidden series (`v-model:hidden`). With two or more
   * series, a click on an entry in the legend hides or shows its line. The
   * last visible line cannot be hidden.
   */
  const hidden = defineModel<string[]>('hidden', { default: () => [] });

  /**
   * The period shown on a time axis, as `[from, to]` in milliseconds, or
   * `null` for all readings (`v-model:zoom`). The user changes it by
   * dragging across the plot or with + and − on the keyboard, and resets
   * it to `null` with Reset zoom or Esc. Set it yourself to open the chart
   * on a period.
   */
  const zoom = defineModel<[number, number] | null>('zoom', { default: null });

  // As many series as there are colours to tell them apart.
  const MOST = 5;
  // A drag shorter than this, in px, is a click, not a period.
  const DRAG_MIN = 6;

  // Its own `locale`, else the app's; a tag the browser does not take
  // reads in the browser's language.
  const localeCode = useLocaleCode();
  const lang = computed(() => usableLocale(props.locale ?? localeCode.value));

  // The chart's own box, there while loading too: the plot is drawn at
  // its width.
  const box = ref<HTMLElement | null>(null);
  const plot = ref<HTMLElement | null>(null);
  const width = useWidth(box, 360);
  const readoutId = useId();
  const clipId = useId();
  // Who moved a group's cursor: unique even across apps, as `useId` is not.
  const chartId = Symbol('CLineChart');

  const shown = computed(() => props.series.slice(0, MOST));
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
      if (given > MOST) {
        warn(
          `CLineChart: shows at most ${MOST} series; ${given} given. Fold the rest into "Other" or split them across charts.`,
        );
      }
    },
    { immediate: true },
  );

  const finite = (value: number | null | undefined): value is number =>
    typeof value === 'number' && Number.isFinite(value);

  // The readings as plain arrays: long series are read in loops, which a
  // reactive proxy slows many times over. Their lengths are followed, so a
  // reading pushed in place redraws too.
  const readings = computed(() =>
    shown.value.map((s) => ({ data: toRaw(s.data), length: s.data.length })),
  );
  const timed = computed(() => props.timestamps !== undefined);
  const times = computed<readonly number[]>(() =>
    toRaw(props.timestamps ?? []),
  );

  watch(
    times,
    (list) => {
      for (let i = 1; i < list.length; i++) {
        if (!(list[i] >= list[i - 1])) {
          warn('CLineChart: `timestamps` must be in ascending order.');
          break;
        }
      }
    },
    { immediate: true },
  );

  // On a time axis, a reading without a time is not drawn. The length is
  // read from the prop, so a time pushed in place redraws too.
  const count = computed(() =>
    props.timestamps
      ? props.timestamps.length
      : Math.max(
          props.xLabels.length,
          ...readings.value.map((s) => s.length),
          0,
        ),
  );

  // ── The period shown ──

  const zoomed = computed(
    () =>
      timed.value &&
      Array.isArray(zoom.value) &&
      finite(zoom.value[0]) &&
      finite(zoom.value[1]),
  );
  // What the x axis spans: the readings' times, an index on labels, or the
  // period zoomed into.
  const domain = computed<[number, number]>(() => {
    const n = count.value;

    if (zoomed.value) {
      const [from, to] = zoom.value as [number, number];

      return from <= to ? [from, to] : [to, from];
    }

    if (!n) {
      return [0, 0];
    }

    return timed.value ? [times.value[0], times.value[n - 1]] : [0, n - 1];
  });
  // The readings inside it, `first` to `last`; none when `first > last`.
  const inside = computed(() => {
    const n = count.value;

    if (!zoomed.value) {
      return { first: 0, last: n - 1 };
    }

    return {
      first: lowerBound(times.value, domain.value[0]),
      last: Math.min(n, upperBound(times.value, domain.value[1])) - 1,
    };
  });
  // Drawn: one reading past each edge of a zoomed period, so a line runs
  // on out of it instead of stopping short of the edge; the plot clips it.
  const drawnRange = computed(() => ({
    from: Math.max(0, inside.value.first - (zoomed.value ? 1 : 0)),
    to: Math.min(count.value - 1, inside.value.last + (zoomed.value ? 1 : 0)),
  }));

  const hasData = computed(() => {
    const { first, last } = inside.value;

    return readings.value.some(({ data }) => {
      for (let i = first; i <= last && i < data.length; i++) {
        if (finite(data[i])) {
          return true;
        }
      }

      return false;
    });
  });
  // No readings yet: a skeleton stands in. What is on screen stays through
  // a refresh, under CLoading's veil.
  const waiting = computed(
    () => props.loading && shown.value.every((s) => s.data.length === 0),
  );

  // With `fill`, what the container leaves; never so low the plot has no
  // room between its padding.
  const filled = ref<number | null>(null);
  const plotHeight = computed(() =>
    Math.max(
      80,
      filled.value ?? props.height ?? (width.value >= 600 ? 240 : 200),
    ),
  );

  useFillHeight(box, () => props.fill, plotHeight, filled);

  // From 0, or below it for negative readings, to a round number over the
  // highest (or `max`), over the readings in view.
  const ticks = computed(() => {
    const { first, last } = inside.value;
    let lowest = Infinity;
    let highest = -Infinity;

    for (const s of visible.value) {
      const data = readings.value[s.index].data;

      for (let i = first; i <= last && i < data.length; i++) {
        const value = data[i];

        if (finite(value)) {
          lowest = value < lowest ? value : lowest;
          highest = value > highest ? value : highest;
        }
      }
    }

    // The threshold stays in view, above or below the readings.
    const limit = props.threshold;

    highest = Math.max(highest, limit ?? -Infinity);

    return niceRange(
      Math.min(lowest, limit ?? Infinity),
      props.max !== undefined && props.max > highest ? props.max : highest,
    );
  });
  const low = computed(() => ticks.value[0]);
  const high = computed(() => ticks.value[ticks.value.length - 1]);

  // Without a `format` of the caller's, as many decimals as the steps need.
  const text = useChartLabels(() => props.labels);
  const locale = useLocale();
  const emptyTitle = computed(
    () => props.emptyText ?? locale.value.lineChart.empty,
  );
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

  // Where a reading stands across, as one function per drawing: a long
  // series calls it per reading.
  const scaleX = computed(() => {
    const [from, to] = domain.value;
    const left = PAD.value.left;
    const run = plotWidth.value;
    const list = times.value;
    const onTime = timed.value;
    const unit = to > from ? run / (to - from) : 0;

    return (index: number) =>
      unit
        ? left + ((onTime ? list[index] : index) - from) * unit
        : left + run / 2;
  });
  const scaleY = computed(() => {
    const bottom = plotHeight.value - PAD.value.bottom;
    const lowest = low.value;
    const highest = high.value;
    const span = highest - lowest || 1;
    const top = PAD.value.top;

    return (value: number) =>
      bottom -
      ((Math.min(Math.max(value, lowest), highest) - lowest) / span) *
        (bottom - top);
  });
  const x = (index: number) => scaleX.value(index);
  const y = (value: number) => scaleY.value(value);
  const zero = computed(() => y(Math.max(0, low.value)));

  // A line broken at every missing reading: the readings `thin` keeps.
  function path(data: ArrayLike<number | null>, picked: number[]): string {
    const sx = scaleX.value;
    const sy = scaleY.value;
    const parts: string[] = [];
    let pen = false;

    for (const index of picked) {
      if (index === BREAK) {
        pen = false;
        continue;
      }

      parts.push(
        `${pen ? 'L' : 'M'}${sx(index).toFixed(1)} ${sy(data[index] as number).toFixed(1)}`,
      );
      pen = true;
    }

    return parts.join(' ');
  }

  // Readings with no neighbour draw no line: they get a dot instead.
  function singles(
    data: ArrayLike<number | null>,
    from: number,
    to: number,
  ): number[] {
    const found: number[] = [];

    for (let i = from; i <= to && i < data.length; i++) {
      if (finite(data[i]) && !finite(data[i - 1]) && !finite(data[i + 1])) {
        found.push(i);
      }
    }

    return found;
  }

  // Each line once per change of data, size or period, not per move of the
  // crosshair; thinned to a few readings a pixel column.
  const lines = computed(() => {
    const { from, to } = drawnRange.value;
    const columns = Math.max(1, Math.round(plotWidth.value));
    const sx = scaleX.value;

    return visible.value.map((s) => {
      const data = readings.value[s.index].data;
      const picked = thin(
        data,
        from,
        Math.min(to, data.length - 1),
        sx,
        columns,
      );

      return {
        index: s.index,
        data,
        picked,
        d: path(data, picked),
        singles: singles(data, from, to),
      };
    });
  });

  // The area under series 1, closed down to the axis run by run; none
  // while series 1 is hidden.
  const area = computed(() => {
    const line = lines.value[0];

    if (line?.index !== 0) {
      return '';
    }

    const { data, picked } = line;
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

    for (const index of picked) {
      if (index === BREAK) {
        close();
      } else {
        run.push(index);
      }
    }

    close();

    return runs.join(' ');
  });

  // The x labels that fit: every 1, 2, 3, 6, 12 or 24… readings (round
  // hours for hourly data), at least 96px apart and wide enough for the
  // first and last, which hang off one side of their point; the ends
  // always shown.
  const labelTicks = computed(() => {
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
    // A box narrower than the y labels leaves no run: the step still
    // moves on, to the first label alone.
    const gap = Math.max(1, plotWidth.value) / (n - 1);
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

  // The x axis's labels: the readings' own on labels; round times, centred
  // and kept inside the chart's box, on a time axis.
  const xAxis = computed(() => {
    if (!timed.value) {
      return labelTicks.value.map((index) => ({
        key: `x${index}`,
        x: x(index),
        label: props.xLabels[index] ?? '',
        anchor: anchor(index),
      }));
    }

    const [from, to] = domain.value;
    const left = PAD.value.left;
    const run = plotWidth.value;

    return timeTicks(from, to, run, lang.value)
      .map((tick) => ({
        key: `t${tick.time}`,
        x:
          to > from
            ? left + ((tick.time - from) / (to - from)) * run
            : left + run / 2,
        label: tick.label,
        anchor: 'middle' as const,
      }))
      .filter((tick) => {
        const half = (tick.label.length * 6.2) / 2;

        return tick.x - half >= 0 && tick.x + half <= width.value;
      });
  });

  // How far apart readings come on a time axis, for how a time reads.
  const spacing = computed(() => {
    const n = times.value.length;

    return n > 1 ? (times.value[n - 1] - times.value[0]) / (n - 1) : 60_000;
  });
  const timeText = (time: number) =>
    readingTime(time, spacing.value, lang.value);

  const period = computed(() =>
    text.value.timeRange(timeText(domain.value[0]), timeText(domain.value[1])),
  );

  const description = computed(() => {
    if (props.summary) {
      return props.summary;
    }

    const { first, last } = inside.value;
    const parts = visible.value.map((s) => {
      const data = readings.value[s.index].data;
      const end = Math.min(last, data.length - 1);
      let from = first;
      let to = end;

      while (from <= end && !finite(data[from])) {
        from += 1;
      }

      while (to >= from && !finite(data[to])) {
        to -= 1;
      }

      return from <= end
        ? text.value.lineRange(
            s.name,
            valueFormat.value(data[from] as number),
            valueFormat.value(data[to] as number),
          )
        : text.value.lineEmpty(s.name);
    });
    const name = props.title ?? text.value.lineChart;

    return `${timed.value && count.value ? `${name}, ${period.value}` : name}: ${parts.join('; ')}.`;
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

  // A new period takes away a crosshair outside it.
  watch(inside, ({ first, last }) => {
    if (
      active.value !== null &&
      (active.value < first || active.value > last)
    ) {
      active.value = null;
    }
  });

  // A load takes away what the crosshair pointed at.
  watch(
    () => props.loading,
    () => {
      active.value = null;
      spoken.value = '';
    },
  );

  // The pointer's place across the plot, in the chart's px.
  function pointAt(event: PointerEvent): number {
    const rect = (event.currentTarget as SVGElement).getBoundingClientRect();

    return ((event.clientX - rect.left) / (rect.width || 1)) * width.value;
  }

  const clampToPlot = (px: number) =>
    Math.min(PAD.value.left + plotWidth.value, Math.max(PAD.value.left, px));

  // What the x axis reads at a place: a time, or a reading's index.
  function valueAt(px: number): number {
    const [from, to] = domain.value;

    return (
      from +
      ((clampToPlot(px) - PAD.value.left) / (plotWidth.value || 1)) *
        (to - from)
    );
  }

  function nearest(px: number): number | null {
    const { first, last } = inside.value;

    if (first > last) {
      return null;
    }

    if (timed.value) {
      return nearestIndex(times.value, valueAt(px), first, last);
    }

    return Math.min(last, Math.max(first, Math.round(valueAt(px))));
  }

  // ── Zooming into a period ──

  // The period being dragged across, in the chart's px.
  const drag = ref<{ from: number; to: number } | null>(null);

  const band = computed(() =>
    drag.value
      ? {
          x: Math.min(drag.value.from, drag.value.to),
          width: Math.abs(drag.value.to - drag.value.from),
        }
      : null,
  );

  function readingsIn(from: number, to: number): number {
    return upperBound(times.value, to) - lowerBound(times.value, from);
  }

  // Every reading again; the keyboard hears the whole period.
  function showWhole(speak: boolean): void {
    const n = count.value;

    zoom.value = null;

    if (speak && n) {
      spoken.value = text.value.timeRange(
        timeText(times.value[0]),
        timeText(times.value[n - 1]),
      );
    }
  }

  // A period with two readings at least, or nothing changes.
  function zoomTo(from: number, to: number, speak: boolean): boolean {
    if (readingsIn(from, to) < 2) {
      return false;
    }

    if (from <= times.value[0] && to >= times.value[count.value - 1]) {
      showWhole(speak);

      return true;
    }

    zoom.value = [from, to];

    if (speak) {
      spoken.value = text.value.timeRange(timeText(from), timeText(to));
    }

    return true;
  }

  // + and −: half or twice the period, around the crosshair (or the
  // middle), kept inside the readings' times.
  function zoomBy(factor: number): void {
    const n = count.value;
    const [from, to] = domain.value;
    const start = times.value[0];
    const end = times.value[n - 1];
    const centre =
      active.value !== null ? times.value[active.value] : (from + to) / 2;
    const span = Math.min(end - start, (to - from) * factor);
    let next = centre - span / 2;

    next = Math.max(start, Math.min(next, end - span));

    // Too few readings to zoom in further: the period stays, and is said.
    if (!zoomTo(next, next + span, true)) {
      spoken.value = period.value;
    }
  }

  function resetZoom(): void {
    showWhole(false);
    // The button goes with the zoom: the plot keeps the focus.
    plot.value?.focus();
  }

  function onPointer(event: PointerEvent): void {
    fromKeys = false;

    if (drag.value) {
      drag.value = { ...drag.value, to: clampToPlot(pointAt(event)) };
    }

    if (count.value) {
      active.value = nearest(pointAt(event));
    }
  }

  // A mouse drag across a time axis zooms into the period; a finger reads
  // the values as before.
  function onDown(event: PointerEvent): void {
    onPointer(event);

    if (
      !timed.value ||
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      !hasData.value
    ) {
      return;
    }

    const at = clampToPlot(pointAt(event));

    drag.value = { from: at, to: at };
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  }

  function onUp(): void {
    const dragged = band.value;

    drag.value = null;

    if (dragged && dragged.width >= DRAG_MIN) {
      zoomTo(valueAt(dragged.x), valueAt(dragged.x + dragged.width), false);
    }
  }

  // A mouse leaving clears the crosshair; a finger lifting does not, or a
  // tap would show nothing. The next tap elsewhere, or blur, clears it.
  function onLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && !drag.value) {
      active.value = null;
    }
  }

  function onKeydown(event: KeyboardEvent): void {
    const n = count.value;

    if (!n) {
      return;
    }

    // + and − zoom a time axis (= is + without Shift); with Ctrl or ⌘
    // they are the browser's own zoom.
    if (
      timed.value &&
      ['+', '=', '-'].includes(event.key) &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      zoomBy(event.key === '-' ? 2 : 0.5);

      return;
    }

    const { first, last } = inside.value;
    const at = active.value;
    let next: number | null = at;

    switch (event.key) {
      case 'ArrowRight':
        next = at === null ? first : Math.min(last, at + 1);
        break;

      case 'ArrowLeft':
        next = at === null ? last : Math.max(first, at - 1);
        break;

      case 'Home':
        next = first;
        break;

      case 'End':
        next = last;
        break;

      case 'Escape':
        // A drag first, then the crosshair, then the zoom; with none, Esc
        // is the page's (a modal around it closes).
        if (drag.value) {
          drag.value = null;
        } else if (at !== null) {
          next = null;
          break;
        } else if (zoomed.value) {
          showWhole(true);
        } else {
          return;
        }

        event.preventDefault();

        return;

      default:
        return;
    }

    event.preventDefault();

    if (first > last) {
      return;
    }

    // A key that moves nothing (→ at the end) is announced again, and
    // leaves nothing waiting for the next data.
    if (next === at) {
      announce();

      return;
    }

    fromKeys = true;
    active.value = next;
  }

  // ── One cursor for a group of charts ──

  const shared = useChartCursor(toRef(props, 'group'), chartId);

  function publish(index: number | null): void {
    const cursor = shared.value?.cursor;

    if (!cursor) {
      return;
    }

    if (index === null) {
      if (cursor.value?.source === chartId) {
        cursor.value = null;
      }

      return;
    }

    cursor.value = timed.value
      ? { source: chartId, time: times.value[index] }
      : { source: chartId, label: props.xLabels[index] };
  }

  watch(active, publish);

  // Where another chart of the group points, as a reading of this one.
  const labelIndex = computed(() => {
    const found = new Map<string, number>();

    if (!timed.value && shared.value) {
      props.xLabels.forEach((label, index) => {
        if (!found.has(label)) {
          found.set(label, index);
        }
      });
    }

    return found;
  });
  const synced = computed(() => {
    const cursor = shared.value?.cursor.value;

    if (!cursor || cursor.source === chartId || props.loading) {
      return null;
    }

    const { first, last } = inside.value;

    if (timed.value && cursor.time !== undefined) {
      const [from, to] = domain.value;

      if (cursor.time < from || cursor.time > to) {
        return null;
      }

      const index = nearestIndex(times.value, cursor.time, first, last);

      return index < 0 ? null : index;
    }

    if (!timed.value && cursor.label !== undefined) {
      const index = labelIndex.value.get(cursor.label);

      return index !== undefined && index >= first && index <= last
        ? index
        : null;
    }

    return null;
  });

  const readout = computed(() => {
    const index = active.value ?? synced.value;

    if (index === null) {
      return null;
    }

    const points = visible.value.map((s) => {
      const value = readings.value[s.index].data[index];

      return {
        name: s.name,
        series: s.index + 1,
        value: finite(value) ? value : null,
      };
    });
    const values = points
      .map((point) => point.value)
      .filter((value): value is number => value !== null);
    const middle = values.length
      ? y(values.reduce((sum, each) => sum + each, 0) / values.length)
      : plotHeight.value / 2;

    // The readout keeps itself inside the plot.
    return {
      index,
      label: timed.value
        ? timeText(times.value[index])
        : (props.xLabels[index] ?? ''),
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

  // The build plays on first show only: new data, or a refresh under the
  // veil, draws the lines at once.
  const built = ref(false);
  let builtTimer: ReturnType<typeof setTimeout> | undefined;

  onBeforeUnmount(() => clearTimeout(builtTimer));

  watch(
    () => hasData.value,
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
    :class="{ 'c-line-chart--built': built, 'c-line-chart--timed': timed }"
  >
    <ChartHead
      :title="title"
      :legend="shown.map((s) => s.name)"
      toggle
      :hidden="hidden"
      @toggle="toggleSeries"
    >
      <template
        v-if="zoomed"
        #extra
      >
        <CButton
          class="c-line-chart__reset"
          variant="link"
          size="sm"
          @click="resetZoom"
          >{{ text.resetZoom }}</CButton
        >
      </template>
    </ChartHead>

    <CSkeleton
      v-if="waiting"
      aria-busy="true"
      :height="`${plotHeight}px`"
      :aria-label="text.loading"
    />

    <CLoading
      v-else
      :loading="loading"
    >
      <CResult
        v-if="!hasData"
        class="c-line-chart__empty"
        :style="{ minHeight: `${plotHeight}px` }"
        size="sm"
        icon="activity"
        :title="emptyTitle"
      />

      <div
        v-else
        ref="plot"
        class="c-line-chart__plot"
        tabindex="0"
        role="application"
        :aria-roledescription="text.lineRole"
        :aria-label="`${description} ${text.keysHint}${timed ? ` ${text.zoomHint}` : ''}`"
        :aria-describedby="active !== null ? readoutId : undefined"
        @keydown="onKeydown"
        @blur="active = null"
      >
        <svg
          :viewBox="`0 0 ${width} ${plotHeight}`"
          :width="width"
          :height="plotHeight"
          aria-hidden="true"
          @pointermove="onPointer"
          @pointerdown="onDown"
          @pointerup="onUp"
          @pointercancel="drag = null"
          @pointerleave="onLeave"
        >
          <defs v-if="zoomed">
            <clipPath :id="clipId">
              <rect
                :x="PAD.left"
                y="0"
                :width="plotWidth"
                :height="plotHeight"
              />
            </clipPath>
          </defs>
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
              v-for="tick in xAxis"
              :key="tick.key"
              :x="tick.x"
              :y="plotHeight - 8"
              :text-anchor="tick.anchor"
            >
              {{ tick.label }}
            </text>
          </g>

          <g :clip-path="zoomed ? `url(#${clipId})` : undefined">
            <path
              v-if="area"
              class="c-line-chart__area"
              :d="area"
            />
          </g>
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
          <g :clip-path="zoomed ? `url(#${clipId})` : undefined">
            <template
              v-for="line in lines"
              :key="line.index"
            >
              <path
                class="c-line-chart__line"
                :class="`c-line-chart__line--s${line.index + 1}`"
                :d="line.d"
              />
              <circle
                v-for="at in line.singles"
                :key="`p${at}`"
                class="c-line-chart__point"
                :class="`c-line-chart__dot--s${line.index + 1}`"
                :cx="x(at)"
                :cy="y(line.data[at] as number)"
                r="2.5"
              />
            </template>
          </g>

          <rect
            v-if="band"
            class="c-line-chart__zoom"
            :x="band.x"
            :y="PAD.top"
            :width="band.width"
            :height="plotHeight - PAD.bottom - PAD.top"
          />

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
    </CLoading>

    <!-- Outside the image, whose inside a reader does not go into. -->
    <span
      class="c-visually-hidden"
      aria-live="polite"
      >{{ spoken }}</span
    >
  </div>
</template>

<style scoped>
  .c-line-chart {
    /* Its readout's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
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

  /* A time axis zooms by a drag: no text is selected on the way. */
  .c-line-chart--timed svg {
    cursor: crosshair;
    user-select: none;
  }

  .c-line-chart__reset {
    margin-left: auto;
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

  .c-line-chart__line--s4 {
    stroke: var(--chart-series-4);
    stroke-dasharray: var(--chart-s4-dash);
  }

  .c-line-chart__line--s5 {
    stroke: var(--chart-series-5);
    stroke-dasharray: var(--chart-s5-dash);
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

  /* The period being dragged across. */
  .c-line-chart__zoom {
    fill: var(--chart-zoom-bg);
    stroke: var(--chart-zoom-edge);
    stroke-width: 1;
  }

  .c-line-chart__point {
    fill: var(--chart-series-1);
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

  .c-line-chart__dot--s4 {
    fill: var(--chart-series-4);
  }

  .c-line-chart__dot--s5 {
    fill: var(--chart-series-5);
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

    .c-line-chart__line--s4 {
      stroke: CanvasText;
      stroke-dasharray: 6 3;
    }

    .c-line-chart__dot--s4 {
      fill: CanvasText;
    }

    .c-line-chart__line--s5 {
      stroke: Highlight;
      stroke-dasharray: none;
    }

    .c-line-chart__dot--s5 {
      fill: Highlight;
    }

    .c-line-chart__area {
      display: none;
    }

    .c-line-chart__zoom {
      fill: none;
      stroke: Highlight;
      stroke-width: 2;
    }
  }
</style>
