<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, watch } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import type { BarItem, ChartFormat, ChartLabels } from '../../types/chart';
  import ChartHead from '../charts/ChartHead.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import { CHART_LABELS } from '../charts/labels';
  import { largest, localeFormat } from '../charts/scale';
  import ItemLink from '../link/ItemLink.vue';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  interface Props {
    /** The rows: a name and a value each. Drawn largest first. */
    data: BarItem[];

    /** The header: what is ranked, in what unit ("Storage by bucket · TiB"). */
    title?: string;

    /**
     * The value of a full bar: a quota, a limit. Left out, the largest
     * value fills its bar.
     */
    max?: number;

    /** How many rows at most; link to the full table for the rest. */
    limit?: number;

    /** `false`: keep the rows in the order given. */
    sort?: boolean;

    /**
     * The one row to call out, by key (or label): the rest are muted, it
     * keeps its colour.
     */
    focus?: string | number;

    /** How values read at the end of each row. */
    format?: ChartFormat;

    /** The language of the numbers; left out, the browser's. */
    locale?: string;

    /** The words the chart says, for translation. */
    labels?: Partial<ChartLabels>;

    /** Waiting for data: skeleton rows, the header in place. */
    loading?: boolean;

    /** Shown in the rows' place when there are none. */
    emptyText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    max: undefined,
    limit: 10,
    sort: true,
    focus: undefined,
    format: undefined,
    locale: undefined,
    labels: () => ({}),
    loading: false,
    emptyText: 'Nothing to compare yet',
  });

  // A tag the browser does not take reads in its own language.
  const lang = computed(() => usableLocale(props.locale));

  const rows = computed(() => {
    const list = props.data.filter((item) => Number.isFinite(item.value));
    const ordered = props.sort
      ? [...list].sort((a, b) => b.value - a.value)
      : list;

    return ordered.slice(0, Math.max(0, Math.floor(props.limit)));
  });

  // A `max` of nothing falls back to the largest value.
  const full = computed(() => {
    const top =
      props.max !== undefined && props.max > 0
        ? props.max
        : largest(rows.value.map((row) => row.value));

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
    /** In place of the rows when there are none: a result with an action. */
    empty?: () => unknown;
  }>();

  const text = computed(() => ({ ...CHART_LABELS, ...props.labels }));
  // Left out, numbers in the chart's language.
  const show = computed(() => props.format ?? localeFormat(lang.value));

  // The bars grow on first show only: a row that moves up the ranking or a
  // reload eases to its new length instead of starting from nothing.
  const built = ref(false);
  let builtTimer: ReturnType<typeof setTimeout> | undefined;

  watch(
    () => !props.loading && rows.value.length > 0,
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
    <ChartHead :title="title" />

    <CSkeleton
      v-if="loading"
      :repeat="Math.min(limit, 5)"
      height="16px"
      gap="12px"
      :aria-label="text.loading"
    />

    <slot
      v-else-if="rows.length === 0"
      name="empty"
    >
      <CResult
        size="sm"
        icon="activity"
        :title="emptyText"
      />
    </slot>

    <ul
      v-else
      class="c-bar-chart__rows"
      :class="{ 'c-bar-chart__rows--focus': focusing }"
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
          <CEllipsis class="c-bar-chart__label">{{ item.label }}</CEllipsis>
          <span
            class="c-bar-chart__track"
            aria-hidden="true"
          >
            <span
              class="c-bar-chart__bar"
              :class="{ 'c-bar-chart__bar--none': !(item.value > 0) }"
              :style="{ width: share(item.value) }"
            ></span>
          </span>
          <span class="c-bar-chart__value">{{ show(item.value) }}</span>
        </ItemLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
  .c-bar-chart {
    min-width: 0;
    container-type: inline-size;
  }

  .c-bar-chart__rows {
    display: grid;
    gap: 4px;
    padding: 0;
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    list-style: none;
  }

  /* Label, bar, value: built in HTML so it reflows instead of scaling. */
  .c-bar-chart__row {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr) minmax(56px, auto);
    gap: 12px;
    align-items: center;
    min-height: 28px;
    padding: 0 6px;
    color: inherit;
    text-decoration: none;
    border-radius: var(--radius-sm);
  }

  @container (max-width: 420px) {
    .c-bar-chart__row {
      grid-template-columns: 96px minmax(0, 1fr) minmax(48px, auto);
      gap: 8px;
    }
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

  .c-bar-chart__label {
    color: var(--bars-label-fg);
  }

  .c-bar-chart__track {
    display: flex;
    height: 16px;
  }

  .c-bar-chart__bar {
    min-width: 2px;
    height: 100%;
    background: var(--chart-series-1);
    border-radius: var(--bars-radius);
    transform-origin: left center;
    transition: width 600ms var(--ease-precise);
  }

  .c-bar-chart:not(.c-bar-chart--built) .c-bar-chart__bar {
    animation: c-bars-grow 600ms var(--ease-precise) both;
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
  .c-bar-chart__rows--focus .c-bar-chart__bar {
    background: var(--bars-muted-bg);
    box-shadow: var(--bars-muted-ring);
  }

  .c-bar-chart__rows--focus .c-bar-chart__item--focus .c-bar-chart__bar {
    background: var(--bars-focus-bg);
    box-shadow: none;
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

    .c-bar-chart__rows--focus .c-bar-chart__bar {
      background: Canvas;
      box-shadow: inset 0 0 0 2px CanvasText;
    }

    .c-bar-chart__rows--focus .c-bar-chart__item--focus .c-bar-chart__bar {
      background: Highlight;
      box-shadow: none;
    }
  }
</style>
