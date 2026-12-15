<script setup lang="ts">
  import { computed, ref, useId, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import type { ChartFormat, ChartLabels } from '../../types/chart';
  import { useChartLabels } from '../charts/labels';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import ChartHead from '../charts/ChartHead.vue';
  import ChartReadoutHead from '../charts/ChartReadoutHead.vue';
  import ChartReadout from '../charts/ChartReadout.vue';
  import CLoading from '../CLoading/CLoading.vue';
  import CResult from '../CResult/CResult.vue';
  import { largest, localeFormat } from '../charts/scale';
  import { useWidth } from '../charts/useWidth';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The values, one array per row: for example one row per day (or week)
     * and one value per hour (or day). `null` or 0 is an empty cell.
     */
    data: (number | null)[][];

    /**
     * One name per row. When left out, Monday to Sunday, shortened, in
     * `locale`.
     */
    rowLabels?: string[];

    /** One name per column. When left out, the hours from 00 to 23. */
    columnLabels?: string[];

    /**
     * The heading above the chart: what is shown and over what period, for
     * example "Replication volume · last 7 days · GiB".
     */
    title?: string;

    /**
     * Turns a cell's value into the text shown in its tooltip. When left
     * out, numbers are written for `locale`.
     */
    format?: ChartFormat;

    /**
     * The language used to write numbers and day names, as a language tag
     * such as `de`. When left out, the app's language (the `code` of its
     * locale) is used; when the app has set no locale, the browser's
     * language.
     */
    locale?: string;

    /**
     * One sentence that tells screen-reader users what the map shows. When
     * left out, the chart writes one that names the busiest cell and says
     * how to read the rest.
     */
    summary?: string;

    /**
     * Replaces some of the chart's built-in words, such as what a screen
     * reader hears, with your own. The words you leave out come from the
     * current locale.
     */
    labels?: Partial<ChartLabels>;

    /**
     * Shows that data is loading. When there are no rows yet, a grey
     * placeholder grid of the expected size stands in their place, with the
     * title and the colour key in place. When rows are already on screen, as
     * during a refresh, they stay in place under a spinner, dimmed and out
     * of reach of the mouse and the keyboard, so the chart keeps its
     * height. As in `CLoading`, the spinner appears after 200 ms and stays
     * for at least 300 ms.
     */
    loading?: boolean;

    /**
     * The text shown in place of the grid when there are no rows. When left
     * out, the locale's text ("No activity recorded" in English).
     */
    emptyText?: string;

    /**
     * The label at the quiet end of the colour key. When left out, the
     * locale's text ("Less" in English).
     */
    lessText?: string;

    /**
     * The label at the busy end of the colour key. When left out, the
     * locale's text ("More" in English).
     */
    moreText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    rowLabels: undefined,
    columnLabels: () =>
      Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0')),
    title: undefined,
    format: undefined,
    locale: undefined,
    summary: undefined,
    labels: () => ({}),
    loading: false,
    emptyText: undefined,
    lessText: undefined,
    moreText: undefined,
  });

  // Its own `locale`, else the app's; a tag the browser does not take
  // reads in the browser's language.
  const localeCode = useLocaleCode();
  const lang = computed(() => usableLocale(props.locale ?? localeCode.value));

  const text = useChartLabels(() => props.labels);
  const locale = useLocale();
  const emptyTitle = computed(
    () => props.emptyText ?? locale.value.heatmap.empty,
  );
  const lessWord = computed(() => props.lessText ?? locale.value.heatmap.less);
  const moreWord = computed(() => props.moreText ?? locale.value.heatmap.more);
  const format = computed(() => props.format ?? localeFormat(lang.value));

  // Monday to Sunday in the chart's language: 5 Jan 2026 is a Monday.
  const rowNames = computed(
    () =>
      props.rowLabels ??
      Array.from({ length: 7 }, (_, day) =>
        new Intl.DateTimeFormat(lang.value, { weekday: 'short' }).format(
          new Date(2026, 0, 5 + day),
        ),
      ),
  );

  defineSlots<{
    /**
     * Replaces the empty message when there are no rows, for example with
     * a `CResult` and a button that starts the activity.
     */
    empty?: () => unknown;
  }>();

  // No readings: the result says so, or while loading a skeleton stands
  // in. Rows on screen stay through a refresh, under CLoading's veil.
  const empty = computed(() => props.data.every((row) => row.length === 0));
  const waiting = computed(() => props.loading && empty.value);

  // The rows given, or with none yet as many as are named; one at least.
  const rowCount = computed(() =>
    Math.max(1, props.data.length || rowNames.value.length),
  );

  const box = ref<HTMLElement | null>(null);
  const width = useWidth(box, 480);
  const readoutId = useId();
  // A label's width in the labels' face, measured on a canvas; 6px a
  // character where there is none (a test, a server).
  let ruler: CanvasRenderingContext2D | null | undefined;

  function textWidth(content: string): number {
    if (ruler === undefined) {
      try {
        ruler =
          typeof document === 'undefined'
            ? null
            : document.createElement('canvas').getContext('2d');
      } catch {
        ruler = null;
      }
    }

    if (!ruler || !box.value) {
      return content.length * 6;
    }

    // The labels' own face once drawn; before, the box's family at 11px.
    const label = box.value.querySelector('.c-heatmap__hour, .c-heatmap__day');
    const style = getComputedStyle(label ?? box.value);

    ruler.font = label
      ? style.font
      : `11px ${style.fontFamily || 'sans-serif'}`;

    return ruler.measureText(content).width;
  }

  // The row labels' column: as wide as the longest, 30 to 120px; longer
  // ones are cut with an ellipsis.
  const labelWidth = computed(() =>
    Math.min(
      120,
      Math.max(
        30,
        Math.max(
          0,
          ...rowNames.value
            .slice(0, rowCount.value)
            .map((label) => textWidth(label) + 8),
        ),
      ),
    ),
  );

  // While the first rows load, as many as are named.
  const columns = computed(() =>
    Math.max(
      1,
      ...(empty.value
        ? [props.columnLabels.length]
        : props.data.map((row) => row.length)),
    ),
  );
  const top = computed(() => largest(props.data.flat()));

  // Four steps: quiet, then thirds of the busiest cell.
  function level(value: number | null | undefined): number {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(value) ||
      !(value > 0)
    ) {
      return 0;
    }

    const share = value / (top.value > 0 ? top.value : 1);

    return share <= 1 / 3 ? 1 : share <= 2 / 3 ? 2 : 3;
  }

  // The grid keeps one proportion at any width: gaps and corners scale
  // with the cells.
  // A cell and its gap (12% of it) share the room; 40px at most, so a few
  // columns do not grow into giant squares.
  const cell = computed(() =>
    Math.min(
      40,
      // A floor small enough that many columns still fit a phone.
      Math.max(
        1.5,
        (width.value - labelWidth.value) / (columns.value * 1.12 + 0.12),
      ),
    ),
  );
  const gridStyle = computed(() => ({
    gridTemplateColumns: `${labelWidth.value}px repeat(${columns.value}, ${cell.value.toFixed(2)}px)`,
    gap: `${(cell.value * 0.12).toFixed(2)}px`,
    '--c-heat-radius': `max(1px, calc(${cell.value.toFixed(2)}px * var(--heat-radius-ratio)))`,
  }));
  // The skeleton's grid: the same columns, the hours' line, then rows as
  // tall as the cells will be, so the grid that replaces it takes the same
  // room.
  const waitingStyle = computed(() => ({
    ...gridStyle.value,
    gridTemplateRows: 'auto',
    gridAutoRows: `minmax(${cell.value.toFixed(2)}px, auto)`,
    '--c-heat-rows': rowCount.value,
  }));

  // A column label every so many columns, as many as the longest label
  // needs, so they never touch.
  const every = computed(() => {
    const longest = Math.max(
      12,
      ...props.columnLabels
        .slice(0, columns.value)
        .map((label) => textWidth(label)),
    );

    return Math.max(1, Math.ceil((longest + 6) / (cell.value * 1.12)));
  });

  // Every `every`th column is named; the last named one only when it fits
  // in the columns left, so it never runs out of the chart.
  function columnLabel(index: number): string {
    const label = props.columnLabels[index] ?? '';

    if (index % every.value !== 0) {
      return '';
    }

    const room = (columns.value - index) * cell.value * 1.12;

    return textWidth(label) <= room ? label : '';
  }

  // ── The pointed cell ──

  const active = ref<{ row: number; col: number } | null>(null);
  const grid = ref<HTMLElement | null>(null);
  // What a screen reader hears as the arrows move.
  const spoken = ref('');

  function onKeydown(event: KeyboardEvent): void {
    const rows = props.data.length;

    if (!rows) {
      return;
    }

    const at = active.value ?? { row: 0, col: 0 };
    const moves: Record<string, [number, number]> = {
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
    };

    if (event.key === 'Escape') {
      // Nothing pointed at: Esc is the page's (a modal around it closes).
      if (!active.value) {
        return;
      }

      active.value = null;
    } else if (event.key === 'Home') {
      active.value = { row: at.row, col: 0 };
    } else if (event.key === 'End') {
      active.value = { row: at.row, col: columns.value - 1 };
    } else if (moves[event.key]) {
      const [dr, dc] = moves[event.key];

      active.value = active.value
        ? {
            row: Math.min(rows - 1, Math.max(0, at.row + dr)),
            col: Math.min(columns.value - 1, Math.max(0, at.col + dc)),
          }
        : at;
    } else {
      return;
    }

    event.preventDefault();
    spoken.value = active.value ? readoutText() : '';
  }

  function readoutText(): string {
    const at = active.value;

    if (!at) {
      return '';
    }

    const value = props.data[at.row]?.[at.col];

    return `${rowNames.value[at.row] ?? ''} ${props.columnLabels[at.col] ?? ''}: ${
      typeof value === 'number' && Number.isFinite(value)
        ? format.value(value)
        : text.value.noReading
    }`;
  }

  // A mouse leaving clears the cell; a finger lifting does not, or a tap
  // would show nothing.
  function onLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      active.value = null;
    }
  }

  // A load takes away what the readout pointed at.
  watch(
    () => props.loading,
    () => {
      active.value = null;
      spoken.value = '';
    },
  );

  // Fewer rows or columns than the pointed cell: nothing is pointed at.
  // Watched by the shape: rows taken out in place (splice) count too.
  watch(
    () => [props.data.length, columns.value],
    () => {
      const at = active.value;

      if (at && (at.row >= props.data.length || at.col >= columns.value)) {
        active.value = null;
        spoken.value = '';
      }
    },
  );

  // Where the pointed cell's centre is, read from the page once drawn.
  const spot = ref({ x: 0, y: 0, offset: 12, height: 0 });

  watch(
    [active, width, () => props.data.length, columns],
    () => {
      const at = active.value;
      const plot = grid.value;
      const el = at && plot?.querySelector(`[data-cell="${at.row}-${at.col}"]`);

      if (!plot || !el) {
        return;
      }

      const outer = plot.getBoundingClientRect();
      const rect = el.getBoundingClientRect();

      // At the cell's centre, opening past its edge; kept inside the grid
      // top to bottom, so it covers neither the hours nor the key.
      const half = 26;

      spot.value = {
        x: rect.left - outer.left + rect.width / 2,
        y: Math.min(
          Math.max(rect.top - outer.top + rect.height / 2, half),
          Math.max(half, outer.height - half),
        ),
        offset: rect.width / 2 + 6,
        height: outer.height,
      };
    },
    { flush: 'post' },
  );

  const readout = computed(() => {
    const at = active.value;

    if (!at) {
      return null;
    }

    const value = props.data[at.row]?.[at.col];

    return {
      title: `${rowNames.value[at.row] ?? ''} · ${props.columnLabels[at.col] ?? ''}`,
      value:
        typeof value === 'number' && Number.isFinite(value)
          ? format.value(value)
          : '—',
      ...spot.value,
    };
  });

  const description = computed(() => {
    let best: { row: number; col: number; value: number } | null = null;

    props.data.forEach((row, r) =>
      row.forEach((value, c) => {
        if (
          value !== null &&
          Number.isFinite(value) &&
          value > 0 &&
          (!best || value > best.value)
        ) {
          best = { row: r, col: c, value };
        }
      }),
    );

    const peak = best as { row: number; col: number; value: number } | null;

    return peak
      ? `${props.summary ?? `${props.title ?? text.value.heatmap}: ${text.value.heatmapPeak(rowNames.value[peak.row] ?? '', props.columnLabels[peak.col] ?? '', format.value(peak.value))}.`} ${text.value.keysHint}`
      : (props.summary ??
          `${props.title ?? text.value.heatmap}: ${text.value.heatmapQuiet}.`);
  });
</script>

<template>
  <div
    ref="box"
    class="c-heatmap"
  >
    <ChartHead :title="title" />

    <!-- The grid's room: the row labels' column and the hours' line kept
         clear, the cells' area in one block. -->
    <CSkeleton
      v-if="waiting"
      aria-busy="true"
      :aria-label="text.loading"
    >
      <div
        class="c-heatmap__grid c-heatmap__waiting"
        :style="waitingStyle"
        aria-hidden="true"
      >
        <span class="c-heatmap__hour">&nbsp;</span>
        <span
          v-for="row in rowCount"
          :key="row"
          class="c-heatmap__day"
          :style="{ gridRow: row + 1 }"
          >&nbsp;</span
        >
        <CSkeleton
          class="c-heatmap__shade"
          height="100%"
        />
      </div>
    </CSkeleton>

    <CLoading
      v-else
      :loading="loading"
    >
      <slot
        v-if="empty"
        name="empty"
      >
        <CResult
          size="sm"
          icon="activity"
          :title="emptyTitle"
        />
      </slot>

      <div
        v-else
        ref="grid"
        class="c-heatmap__plot"
        tabindex="0"
        role="application"
        :aria-roledescription="text.heatmapRole"
        :aria-label="description"
        :aria-describedby="readout ? readoutId : undefined"
        @keydown="onKeydown"
        @blur="active = null"
        @pointerleave="onLeave"
      >
        <div
          class="c-heatmap__grid"
          :style="gridStyle"
          aria-hidden="true"
        >
          <span></span>
          <span
            v-for="col in columns"
            :key="`h${col}`"
            class="c-heatmap__hour"
            >{{ columnLabel(col - 1) }}</span
          >

          <template
            v-for="(row, r) in data"
            :key="`r${r}`"
          >
            <span
              class="c-heatmap__day"
              :title="rowNames[r]"
              >{{ rowNames[r] }}</span
            >
            <span
              v-for="col in columns"
              :key="`c${r}-${col}`"
              class="c-heatmap__cell"
              :data-cell="`${r}-${col - 1}`"
              :class="[
                `c-heatmap__cell--l${level(row[col - 1])}`,
                {
                  'c-heatmap__cell--active':
                    active?.row === r && active?.col === col - 1,
                },
              ]"
              @pointerenter="active = { row: r, col: col - 1 }"
            ></span>
          </template>
        </div>

        <ChartReadout
          v-if="readout"
          :id="readoutId"
          :x="readout.x"
          :y="readout.y"
          :width="width"
          :offset="readout.offset"
          :height="readout.height"
        >
          <ChartReadoutHead>{{ readout.title }}</ChartReadoutHead>
          <span class="c-chart-readout__val c-heatmap__value">{{
            readout.value
          }}</span>
        </ChartReadout>
      </div>
    </CLoading>

    <span
      class="c-visually-hidden"
      aria-live="polite"
      >{{ spoken }}</span
    >

    <div
      v-if="waiting || !empty"
      class="c-heatmap__key"
      aria-hidden="true"
    >
      <span>{{ lessWord }}</span>
      <span
        v-for="step in 4"
        :key="step"
        class="c-heatmap__cell c-heatmap__swatch"
        :class="`c-heatmap__cell--l${step - 1}`"
      ></span>
      <span>{{ moreWord }}</span>
    </div>
  </div>
</template>

<style scoped>
  .c-heatmap {
    position: relative;
    /* Its readout's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
    min-width: 0;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
  }

  .c-heatmap__plot {
    position: relative;
    border-radius: var(--radius-sm);
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: var(--focus-ring-offset);
  }

  .c-heatmap__plot:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-heatmap__grid {
    display: grid;
  }

  /* The skeleton's grid: the hours' line and the labels' column kept
     clear, as tall as their text; one block over the cells' area. */
  .c-heatmap__waiting > .c-heatmap__hour {
    grid-row: 1;
    grid-column: 2 / -1;
  }

  .c-heatmap__waiting > .c-heatmap__day {
    grid-column: 1;
  }

  .c-heatmap__shade {
    grid-row: 2 / span var(--c-heat-rows);
    grid-column: 2 / -1;
  }

  .c-heatmap__hour {
    padding-bottom: var(--space-1);
    line-height: 1;
    white-space: nowrap;
    color: var(--heat-label-fg);
  }

  .c-heatmap__day {
    align-self: center;
    overflow: hidden;
    line-height: 1;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--heat-label-fg);
  }

  .c-heatmap__cell {
    aspect-ratio: 1;
    background: var(--heat-l0);
    border-radius: var(--c-heat-radius, var(--radius-1));
    box-shadow: var(--heat-cell-ring);
  }

  .c-heatmap__cell--l1 {
    background: var(--heat-l1);
  }

  .c-heatmap__cell--l2 {
    background: var(--heat-l2);
  }

  .c-heatmap__cell--l3 {
    background: var(--heat-l3);
    box-shadow: none;
  }

  .c-heatmap__cell--active {
    outline: var(--bw-base) solid var(--heat-hover);
    outline-offset: var(--heat-active-offset);
  }

  .c-heatmap__value {
    text-align: left;
  }

  .c-heatmap__key {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    margin-top: var(--space-3);
    color: var(--heat-label-fg);
  }

  .c-heatmap__swatch {
    width: var(--heat-swatch);
  }

  /* Forced colours would paint every cell the page's ground: the steps
     keep their own colours, each in a frame. */
  @media (forced-colors: active) {
    .c-heatmap__cell {
      forced-color-adjust: none;
      outline: var(--bw-hair) solid CanvasText;
      outline-offset: calc(-1 * var(--bw-hair));
    }

    /* Steps in system colours, quiet to busy, on any scheme. */
    .c-heatmap .c-heatmap__cell--l0 {
      background: Canvas;
    }

    .c-heatmap .c-heatmap__cell--l1 {
      background: GrayText;
    }

    .c-heatmap .c-heatmap__cell--l2 {
      background: Highlight;
    }

    .c-heatmap .c-heatmap__cell--l3 {
      background: CanvasText;
    }
  }
</style>
