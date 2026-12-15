<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, warn, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import type { BarItem, ChartFormat, ChartLabels } from '../../types/chart';
  import ChartHead from '../charts/ChartHead.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import { useChartLabels } from '../charts/labels';
  import { largest, localeFormat } from '../charts/scale';
  import ItemLink from '../link/ItemLink.vue';
  import CLoading from '../CLoading/CLoading.vue';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The rows of the chart, each with a `label` and a `value`. With
     * `series`, each `value` is an array with one number per series. The
     * rows are sorted from largest to smallest unless `sort` is `false`. A
     * row without any number is not shown.
     */
    data: BarItem[];

    /**
     * Turns the chart into grouped bars. List the names of the values that
     * each row compares, two to five, in the order of their colours. Each
     * row's `value` is then an array with one number per name, drawn as
     * bars side by side under the row's name. The header shows the names as
     * a legend, and the rows are sorted by their first value. Names after
     * the fifth are ignored, with a warning in development.
     */
    series?: string[];

    /**
     * The heading above the chart. Say what is compared and in which unit,
     * for example "Storage by bucket · TiB".
     */
    title?: string;

    /**
     * The value of a full-length bar, such as a quota or a limit. Larger
     * values are drawn as a full bar. When left out, the largest value
     * fills its bar.
     */
    max?: number;

    /**
     * The most rows to show. The chart keeps the first rows after sorting,
     * so by default the largest. Link to the full list for the rest.
     */
    limit?: number;

    /**
     * Sorts the rows from largest to smallest. Set to `false` to keep the
     * order of `data`, for items with an order of their own, such as
     * storage tiers.
     */
    sort?: boolean;

    /**
     * Highlights one row, given by its `key` (or by its `label` when no row
     * has that key). That row keeps its colour, and the other bars are
     * muted.
     */
    focus?: string | number;

    /**
     * Turns a value into the text shown at the end of its bar, for example
     * with its unit. When left out, numbers are formatted for `locale`.
     */
    format?: ChartFormat;

    /**
     * The language used to write numbers, as a language tag such as `de`.
     * When left out, the app's language (the `code` of its locale) is used;
     * when the app has set no locale, the browser's language.
     */
    locale?: string;

    /**
     * Replaces some of the chart's built-in words, such as what a screen
     * reader hears, with your own. The words you leave out come from the
     * current locale.
     */
    labels?: Partial<ChartLabels>;

    /**
     * Shows that data is loading. When there are no rows yet, grey
     * placeholder rows (up to five) stand in their place under the title.
     * When rows are already on screen, as during a refresh, they stay in
     * place under a spinner, dimmed and out of reach of the mouse and the
     * keyboard, so the chart keeps its height. As in `CLoading`, the
     * spinner appears after 200 ms and stays for at least 300 ms.
     */
    loading?: boolean;

    /**
     * The text shown in place of the rows when there are none. When left
     * out, the locale's text ("Nothing to compare yet" in English).
     */
    emptyText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    series: () => [],
    title: undefined,
    max: undefined,
    limit: 10,
    sort: true,
    focus: undefined,
    format: undefined,
    locale: undefined,
    labels: () => ({}),
    loading: false,
    emptyText: undefined,
  });

  // Its own `locale`, else the app's; a tag the browser does not take
  // reads in the browser's language.
  const localeCode = useLocaleCode();
  const lang = computed(() => usableLocale(props.locale ?? localeCode.value));

  // No data yet: skeleton rows stand in, as many as will likely come.
  // Rows on screen stay through a refresh, under CLoading's veil.
  const waiting = computed(() => props.loading && props.data.length === 0);
  const waitingRows = computed(() =>
    Math.min(5, Math.max(1, Math.floor(props.limit) || 1)),
  );

  // As many series as there are colours to tell them apart.
  const MOST = 5;
  const names = computed(() => props.series.slice(0, MOST));
  const grouped = computed(() => names.value.length > 1);

  watch(
    () => props.series.length,
    (given) => {
      if (given > MOST) {
        warn(
          `CBarChart: groups at most ${MOST} series; ${given} given. Fold the rest into "Other" or split them across charts.`,
        );
      }
    },
    { immediate: true },
  );

  const finite = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);

  // A row's values, one per series (one without `series`); a value left
  // out is missing.
  function valuesOf(item: BarItem): number[] {
    const given = Array.isArray(item.value) ? item.value : [item.value];

    return grouped.value
      ? names.value.map((_, index) => given[index])
      : given.slice(0, 1);
  }

  // A row ranks by its first value.
  const rank = (item: BarItem) => {
    const first = valuesOf(item)[0];

    return finite(first) ? first : -Infinity;
  };

  const rows = computed(() => {
    const list = props.data.filter((item) => valuesOf(item).some(finite));
    const ordered = props.sort
      ? [...list].sort((a, b) => rank(b) - rank(a))
      : list;

    return ordered.slice(0, Math.max(0, Math.floor(props.limit)));
  });

  // A `max` of nothing falls back to the largest value.
  const full = computed(() => {
    const top =
      props.max !== undefined && props.max > 0
        ? props.max
        : largest(rows.value.flatMap(valuesOf));

    return top > 0 ? top : 1;
  });

  // `focus` names a row by key or label, as text or number alike; with no
  // row shown to match, nothing is muted.
  // The key first: a label is matched only when no row has that key, so
  // one row is called out, never two.
  const wanted = computed(() =>
    props.focus === undefined ? '' : String(props.focus),
  );
  const byKey = computed(() =>
    rows.value.some(
      (item) => item.key !== undefined && String(item.key) === wanted.value,
    ),
  );

  function isFocus(item: BarItem): boolean {
    if (wanted.value === '') {
      return false;
    }

    return byKey.value
      ? item.key !== undefined && String(item.key) === wanted.value
      : item.label === wanted.value;
  }

  const focusing = computed(() => rows.value.some(isFocus));

  function share(value: number): string {
    if (!finite(value)) {
      return '0%';
    }

    return `${(Math.min(Math.max(value, 0), full.value) / full.value) * 100}%`;
  }

  const keyOf = (item: BarItem) => item.key ?? item.label;

  // Two rows of the same name (a bucket in two clusters) still get keys of
  // their own: the second takes its place in the list.
  const rowKeys = computed(() => {
    const seen = new Set<string | number>();

    return rows.value.map((item, index) => {
      const key = keyOf(item);
      const unique = seen.has(key) ? `${key}#${index}` : key;

      seen.add(key);

      return unique;
    });
  });

  defineSlots<{
    /**
     * Replaces the empty message when there are no rows, for example with
     * a `CResult` and a button that adds the first item.
     */
    empty?: () => unknown;
  }>();

  const text = useChartLabels(() => props.labels);
  const locale = useLocale();
  const emptyTitle = computed(
    () => props.emptyText ?? locale.value.barChart.empty,
  );
  // Left out, numbers in the chart's language.
  const show = computed(() => props.format ?? localeFormat(lang.value));

  // The bars grow on first show only: a row that moves up the ranking or a
  // refresh eases to its new length instead of starting from nothing.
  const built = ref(false);
  let builtTimer: ReturnType<typeof setTimeout> | undefined;

  watch(
    () => rows.value.length > 0,
    (drawn) => {
      if (drawn && !built.value) {
        builtTimer = setTimeout(() => (built.value = true), 650);
      }
    },
    { immediate: true },
  );
  onBeforeUnmount(() => clearTimeout(builtTimer));
</script>

<template>
  <div
    class="c-bar-chart"
    :class="{ 'c-bar-chart--built': built }"
  >
    <ChartHead
      :title="title"
      :legend="grouped ? names : undefined"
    />

    <!-- Each bar in a row of the chart's own, so the rows to come take the
         same room; grouped, a line of text a series, as tall as a value. -->
    <CSkeleton
      v-if="waiting"
      aria-busy="true"
      :aria-label="text.loading"
    >
      <div
        class="c-bar-chart__rows"
        :class="{ 'c-bar-chart__rows--group': grouped }"
      >
        <div
          v-for="n in waitingRows"
          :key="n"
          class="c-bar-chart__row"
        >
          <template v-if="grouped">
            <CSkeleton
              v-for="m in names.length"
              :key="m"
              class="c-bar-chart__waiting"
              type="text"
            />
          </template>
          <CSkeleton
            v-else
            class="c-bar-chart__waiting"
            height="16px"
          />
        </div>
      </div>
    </CSkeleton>

    <CLoading
      v-else
      :loading="loading"
    >
      <slot
        v-if="rows.length === 0"
        name="empty"
      >
        <CResult
          size="sm"
          icon="activity"
          :title="emptyTitle"
        />
      </slot>

      <ul
        v-else
        class="c-bar-chart__rows"
        :class="{
          'c-bar-chart__rows--focus': focusing,
          'c-bar-chart__rows--group': grouped,
        }"
        :aria-label="title"
      >
        <li
          v-for="(item, index) in rows"
          :key="rowKeys[index]"
          :class="{ 'c-bar-chart__item--focus': focusing && isFocus(item) }"
        >
          <ItemLink
            class="c-bar-chart__row"
            :class="{ 'c-bar-chart__row--link': item.href || item.to }"
            :to="item.to"
            :href="item.href"
            :aria-current="focusing && isFocus(item) ? 'true' : undefined"
          >
            <CEllipsis
              class="c-bar-chart__label"
              :style="grouped ? { gridRow: `span ${names.length}` } : undefined"
              >{{ item.label }}</CEllipsis
            >
            <!-- One bar a series, its value beside it; a reader hears the
                 series' name before each value. -->
            <template
              v-for="(value, n) in valuesOf(item)"
              :key="n"
            >
              <span
                class="c-bar-chart__track"
                aria-hidden="true"
              >
                <span
                  class="c-bar-chart__bar"
                  :class="[
                    `c-bar-chart__bar--s${n + 1}`,
                    { 'c-bar-chart__bar--none': !(value > 0) },
                  ]"
                  :style="{ width: share(value) }"
                ></span>
              </span>
              <span class="c-bar-chart__value"
                ><span
                  v-if="grouped"
                  class="c-bar-chart__sr c-visually-hidden"
                  >{{ `${names[n]} ` }}</span
                >
                <template v-if="finite(value)">{{ show(value) }}</template>
                <template v-else
                  ><span aria-hidden="true">—</span
                  ><span class="c-bar-chart__sr c-visually-hidden">{{
                    text.noReading
                  }}</span></template
                ></span
              >
            </template>
          </ItemLink>
        </li>
      </ul>
    </CLoading>
  </div>
</template>

<style scoped>
  .c-bar-chart {
    min-width: 0;
    container-type: inline-size;
  }

  .c-bar-chart__rows {
    display: grid;
    gap: var(--space-1);
    padding: 0;
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    list-style: none;
  }

  /* Label, bar, value: built in HTML so it reflows instead of scaling. */
  .c-bar-chart__row {
    display: grid;
    grid-template-columns:
      var(--bars-label-w) minmax(0, 1fr)
      minmax(var(--bars-value-min-w), auto);
    gap: var(--space-3);
    align-items: center;
    min-height: var(--bars-row-h);
    padding: 0 var(--bars-row-px);
    color: inherit;
    text-decoration: none;
    border-radius: var(--radius-sm);
  }

  @container (max-width: 420px) {
    .c-bar-chart__row {
      grid-template-columns:
        var(--bars-label-w-narrow) minmax(0, 1fr)
        minmax(var(--bars-value-min-w-narrow), auto);
      gap: var(--space-2);
    }
  }

  /* Grouped: the name beside its bars, one under another, close together. */
  .c-bar-chart__rows--group .c-bar-chart__row {
    row-gap: var(--bars-group-gap);
    padding-block: var(--space-1);
  }

  .c-bar-chart__rows--group .c-bar-chart__track {
    height: var(--bars-track-h-group);
  }

  .c-bar-chart__row--link:hover {
    background: var(--bars-row-hover);
    box-shadow: var(--bars-row-hover-ring);
  }

  .c-bar-chart__row--link:active {
    background: var(--bars-row-press);
  }

  .c-bar-chart__row--link:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* A skeleton bar across its row. */
  .c-bar-chart__waiting {
    grid-column: 1 / -1;
  }

  .c-bar-chart__label {
    color: var(--bars-label-fg);
  }

  .c-bar-chart__track {
    display: flex;
    height: var(--bars-track-h);
  }

  .c-bar-chart__bar {
    min-width: var(--bars-min-w);
    height: 100%;
    background: var(--chart-series-1);
    border-radius: var(--bars-radius);
    transform-origin: left center;
    transition: width 600ms var(--ease-precise);
  }

  .c-bar-chart:not(.c-bar-chart--built) .c-bar-chart__bar {
    animation: c-bars-grow 600ms var(--ease-precise) both;
  }

  .c-bar-chart__bar--s2 {
    background: var(--chart-series-2);
  }

  .c-bar-chart__bar--s3 {
    background: var(--bars-k3);
  }

  .c-bar-chart__bar--s4 {
    background: var(--bars-k4);
  }

  .c-bar-chart__bar--s5 {
    background: var(--bars-k5);
    box-shadow: var(--bars-k5-ring);
  }

  /* Nothing reads as nothing, not as a sliver. */
  .c-bar-chart__bar--none {
    min-width: 0;
  }

  .c-bar-chart__value {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    color: var(--bars-value-fg);
    text-align: right;
    white-space: nowrap;
  }

  /* One row called out: the rest muted, it keeps its colour. */
  .c-bar-chart__rows--focus:not(.c-bar-chart__rows--group) .c-bar-chart__bar {
    background: var(--bars-muted-bg);
    box-shadow: var(--bars-muted-ring);
  }

  .c-bar-chart__rows--focus:not(.c-bar-chart__rows--group)
    .c-bar-chart__item--focus
    .c-bar-chart__bar {
    background: var(--bars-focus-bg);
    box-shadow: none;
  }

  /* Grouped, the rest keep their series' colours, faded. */
  .c-bar-chart__rows--group.c-bar-chart__rows--focus
    > li:not(.c-bar-chart__item--focus)
    .c-bar-chart__bar {
    opacity: var(--bars-group-muted-opacity);
  }

  .c-bar-chart__item--focus .c-bar-chart__label {
    font-weight: 600;
    color: var(--bars-value-fg);
  }

  @keyframes c-bars-grow {
    from {
      transform: scaleX(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-bar-chart__bar {
      transition: none;
      animation: none;
    }
  }

  /* Forced colours would paint the bars the page's ground: they are drawn
     in the text's colour, a muted one as an outline, the called-out one in
     the highlight. */
  @media (forced-colors: active) {
    .c-bar-chart__bar {
      forced-color-adjust: none;
      background: CanvasText;
    }

    .c-bar-chart__rows--focus:not(.c-bar-chart__rows--group) .c-bar-chart__bar {
      background: Canvas;
      box-shadow: inset 0 0 0 var(--bw-base) CanvasText;
    }

    .c-bar-chart__rows--focus:not(.c-bar-chart__rows--group)
      .c-bar-chart__item--focus
      .c-bar-chart__bar {
      background: Highlight;
      box-shadow: none;
    }

    /* Grouped bars in their legend keys' colours, told apart by fill as
       the line chart's series are by dash. */
    .c-bar-chart__bar--s2 {
      background: Highlight;
    }

    .c-bar-chart__bar--s3 {
      background: repeating-linear-gradient(
        45deg,
        LinkText 0 var(--chart-hatch-w),
        Canvas var(--chart-hatch-w) var(--chart-hatch-period)
      );
    }

    .c-bar-chart__bar--s4 {
      background: repeating-linear-gradient(
        45deg,
        CanvasText 0 var(--chart-hatch-w),
        Canvas var(--chart-hatch-w) var(--chart-hatch-period)
      );
    }

    .c-bar-chart__bar--s5 {
      background: Canvas;
      box-shadow: inset 0 0 0 var(--bw-base) Highlight;
    }
  }
</style>
