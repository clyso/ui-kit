<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import type { ChartFormat, ChartLabels, StackItem } from '../../types/chart';
  import ChartHead from '../charts/ChartHead.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import { useChartLabels } from '../charts/labels';
  import { localeFormat, percentText, percents } from '../charts/scale';
  import CLoading from '../CLoading/CLoading.vue';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import ChartReadout from '../charts/ChartReadout.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /**
     * The parts of the total, each with a `label` and a `value`. Negative
     * values and values that are not numbers are ignored.
     */
    data: StackItem[];

    /**
     * How the parts are ordered and coloured. `category` (pools, tenants)
     * sorts them from largest to smallest and leaves out empty ones; with
     * more than four parts, the three largest keep their colours, and the
     * rest are combined into one grey "Other" part at the end. `sequence`
     * (size or age ranges) keeps the order you give, even for an empty
     * range, and shades one colour from strong to light; with more than
     * five parts, the fifth and all after it are combined into one part,
     * named by `otherText`.
     */
    type?: 'category' | 'sequence';

    /**
     * The heading above the chart: the total and what it is, for example
     * "Capacity by pool · 1.4 PiB used".
     */
    title?: string;

    /**
     * Turns a part's value into the text shown in its tooltip, for example
     * "336 k objects". When left out, numbers are written for `locale`.
     */
    format?: ChartFormat;

    /**
     * The language used to write numbers and percentages ("42 %" in
     * German), as a language tag such as `de`. When left out, the app's
     * language (the `code` of its locale) is used; when the app has set no
     * locale, the browser's language.
     */
    locale?: string;

    /**
     * One sentence that tells screen-reader users what the bar shows. When
     * left out, the chart writes one from the name, share and value of each
     * part.
     */
    summary?: string;

    /**
     * Replaces some of the chart's built-in words, such as what a screen
     * reader hears, with your own. The words you leave out come from the
     * current locale.
     */
    labels?: Partial<ChartLabels>;

    /**
     * The name of the part that combines the rest. When only one part is
     * left over, it keeps its own name. When left out, the locale's text
     * ("Other" in English).
     */
    otherText?: string;

    /**
     * Shows that data is loading. When there is no `data` yet, a grey
     * placeholder bar and legend stand in their place under the title. When
     * parts are already on screen, as during a refresh, they stay in place
     * under a spinner, dimmed and out of reach of the mouse and the
     * keyboard, so the chart keeps its height. As in `CLoading`, the
     * spinner appears after 200 ms and stays for at least 300 ms.
     */
    loading?: boolean;

    /**
     * The text shown in place of the bar when the total is zero. When left
     * out, the locale's text ("Nothing to break down yet" in English).
     */
    emptyText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    type: 'category',
    title: undefined,
    format: undefined,
    locale: undefined,
    summary: undefined,
    labels: () => ({}),
    otherText: undefined,
    loading: false,
    emptyText: undefined,
  });

  // Its own `locale`, else the app's; a tag the browser does not take
  // reads in the browser's language.
  const localeCode = useLocaleCode();
  const lang = computed(() => usableLocale(props.locale ?? localeCode.value));

  const locale = useLocale();
  const emptyTitle = computed(
    () => props.emptyText ?? locale.value.stackedBar.empty,
  );

  interface Part extends StackItem {
    /** Its colour slot, 1 to 5. */
    slot: number;
    share: number;
  }

  const parts = computed<Part[]>(() => {
    const valid = props.data.filter(
      (item) => Number.isFinite(item.value) && item.value >= 0,
    );
    let list: StackItem[];
    const fold = (rest: StackItem[]) =>
      rest.length === 1
        ? rest[0]
        : {
            label: props.otherText ?? locale.value.stackedBar.other,
            value: rest.reduce((sum, item) => sum + item.value, 0),
          };

    if (props.type === 'sequence') {
      // The order is the meaning: an empty range keeps its place and colour.
      list =
        valid.length > 5 ? [...valid.slice(0, 4), fold(valid.slice(4))] : valid;
    } else {
      const sorted = valid
        .filter((item) => item.value > 0)
        .sort((a, b) => b.value - a.value);

      // Three colours; past them one grey part, named for the one it holds
      // or "Other" for several.
      list =
        sorted.length > 4
          ? [...sorted.slice(0, 3), fold(sorted.slice(3))]
          : sorted;
    }

    if (!list.some((item) => item.value > 0)) {
      return [];
    }

    const shares = percents(list.map((item) => item.value));

    return list.map((item, index) => ({
      ...item,
      slot: index + 1,
      share: shares[index],
    }));
  });

  // A part too small for a whole percent reads "<1%", one too large for
  // anything else to show reads ">99%": never a 0 or 100 that is not so.
  function shareText(part: Part): string {
    if (part.value > 0 && part.share === 0) {
      return `<${percentText(1, lang.value)}`;
    }

    if (
      part.share === 100 &&
      parts.value.some((each) => each !== part && each.value > 0)
    ) {
      return `>${percentText(99, lang.value)}`;
    }

    return percentText(part.share, lang.value);
  }

  const text = useChartLabels(() => props.labels);
  // Left out, numbers in the chart's language.
  const format = computed(() => props.format ?? localeFormat(lang.value));

  defineSlots<{
    /**
     * Replaces the empty message when the total is zero, for example with a
     * `CResult` and a button that adds the first item.
     */
    empty?: () => unknown;
  }>();

  // ── The pointed part ──

  const readoutId = useId();
  const bar = ref<HTMLElement | null>(null);
  // The pointed part by its slot; its name, share and value are read from
  // the data as it is now, so a store's update shows in the readout.
  const active = ref<{
    slot: number;
    x: number;
    y: number;
    width: number;
  } | null>(null);

  // A mouse leaving clears the readout; a finger lifting keeps it, until
  // a tap anywhere else.
  function onLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      active.value = null;
    }
  }

  function onOutside(event: PointerEvent): void {
    if (!bar.value?.contains(event.target as Node)) {
      active.value = null;
    }
  }

  watch(active, (value) => {
    if (value) {
      document.addEventListener('pointerdown', onOutside);
    } else {
      document.removeEventListener('pointerdown', onOutside);
    }
  });
  onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));

  const pointed = computed(() =>
    active.value
      ? parts.value.find(
          (part) => part.slot === active.value?.slot && part.value > 0,
        )
      : undefined,
  );

  // What a screen reader hears as the arrows move (not as a mouse hovers).
  const spoken = ref('');

  // A load or another type takes away what the readout pointed at, and
  // what was said of it.
  watch(
    () => [props.loading, props.type],
    () => {
      active.value = null;
      spoken.value = '';
    },
  );

  // New values (in place or a new array) move the parts: the readout
  // follows its part, or goes when the part has.
  watch(
    parts,
    () => {
      const at = active.value;

      if (!at) {
        return;
      }

      const el = bar.value?.querySelector<HTMLElement>(
        `[data-slot="${at.slot}"]`,
      );
      const part = pointed.value;

      if (part && el) {
        show(part, el);
      } else {
        active.value = null;
      }
    },
    { flush: 'post' },
  );

  // Under the pointed part, centred on it; the readout keeps itself inside
  // the chart.
  function point(part: Part, event: PointerEvent): void {
    show(part, event.currentTarget as HTMLElement);
  }

  function show(part: Part, el: HTMLElement): void {
    const outer = bar.value?.getBoundingClientRect();
    const rect = el.getBoundingClientRect();

    if (!outer) {
      return;
    }

    const centre = rect.left - outer.left + rect.width / 2;

    active.value = {
      slot: part.slot,
      x: centre,
      y: rect.bottom - outer.top + 6,
      width: outer.width,
    };
  }

  // Read whole, with every part's value: the readout is for the eye.
  const description = computed(
    () =>
      props.summary ??
      `${props.title ?? text.value.stackedBar}: ` +
        parts.value
          .map(
            (part) =>
              `${part.label} ${shareText(part)}, ${format.value(part.value)}`,
          )
          .join('; ') +
        '.',
  );

  // The parts drawn: their sum, so the bar is full whatever the unit.
  const total = computed(() =>
    parts.value.reduce((sum, part) => sum + part.value, 0),
  );

  // ← and → walk the parts for a keyboard, showing each one's readout.
  function onKeydown(event: KeyboardEvent): void {
    const drawn = parts.value.filter((part) => part.value > 0);
    const at = active.value
      ? drawn.findIndex((part) => part.slot === active.value?.slot)
      : -1;
    let next: number;

    if (event.key === 'ArrowRight') {
      next = Math.min(drawn.length - 1, at + 1);
    } else if (event.key === 'ArrowLeft') {
      next = Math.max(0, at < 0 ? 0 : at - 1);
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = drawn.length - 1;
    } else if (event.key === 'Escape' && active.value) {
      active.value = null;
      spoken.value = '';
      event.preventDefault();

      return;
    } else {
      return;
    }

    event.preventDefault();

    const part = drawn[next];
    const el = bar.value?.querySelector<HTMLElement>(
      `[data-slot="${part?.slot}"]`,
    );

    if (part && el) {
      show(part, el);
      spoken.value = `${part.label}, ${shareText(part)}, ${format.value(part.value)}`;
    }
  }

  // A new width moves the parts: the readout would point at nothing.
  let resize: ResizeObserver | undefined;

  watch(bar, (el) => {
    resize?.disconnect();

    if (el && typeof ResizeObserver !== 'undefined') {
      let first = true;

      resize = new ResizeObserver(() => {
        if (!first) {
          active.value = null;
        }

        first = false;
      });
      resize.observe(el);
    }
  });
  onBeforeUnmount(() => resize?.disconnect());
</script>

<template>
  <div class="c-stacked-bar">
    <ChartHead :title="title" />

    <!-- No data yet: the bar, and the legend laid out for four parts (the
         most a category bar shows), in the legend's own grid. Parts on
         screen stay through a refresh, under CLoading's veil. -->
    <CSkeleton
      v-if="loading && data.length === 0"
      gap="0"
      aria-busy="true"
      :aria-label="text.loading"
    >
      <CSkeleton
        class="c-stacked-bar__frame"
        height="20px"
      />
      <div class="c-stacked-bar__key">
        <CSkeleton
          v-for="n in 4"
          :key="n"
          type="text"
        />
      </div>
    </CSkeleton>

    <CLoading
      v-else
      :loading="loading"
    >
      <slot
        v-if="parts.length === 0"
        name="empty"
      >
        <CResult
          size="sm"
          icon="activity"
          :title="emptyTitle"
        />
      </slot>

      <template v-else>
        <!-- The readout sits beside the bar, not in it: the bar's build
             clips what is inside it. -->
        <div
          ref="bar"
          class="c-stacked-bar__frame"
          @pointerleave="onLeave"
        >
          <div
            class="c-stacked-bar__bar"
            :class="`c-stacked-bar__bar--${type}`"
            role="application"
            :aria-roledescription="text.stackedRole"
            :aria-label="`${description} ${text.keysHint}`"
            :aria-describedby="pointed ? readoutId : undefined"
            tabindex="0"
            @keydown="onKeydown"
            @blur="active = null"
          >
            <template
              v-for="part in parts"
              :key="part.slot"
            >
              <span
                v-if="part.value > 0"
                class="c-stacked-bar__seg"
                :class="`c-stacked-bar__seg--k${part.slot}`"
                :data-slot="part.slot"
                :style="{ flexGrow: (part.value / total) * 100 }"
                @pointerenter="point(part, $event)"
                @pointerdown="point(part, $event)"
              ></span>
            </template>
          </div>

          <ChartReadout
            v-if="active && pointed"
            :id="readoutId"
            class="c-stacked-bar__readout"
            :x="active.x"
            :y="active.y"
            :width="active.width"
            place="below"
          >
            {{ pointed.label }} · {{ shareText(pointed) }} ·
            {{ format(pointed.value) }}
          </ChartReadout>
        </div>

        <ul
          class="c-stacked-bar__key"
          :class="`c-stacked-bar__key--${type}`"
          aria-hidden="true"
        >
          <li
            v-for="part in parts"
            :key="part.slot"
            class="c-stacked-bar__key-item"
          >
            <span
              class="c-stacked-bar__swatch"
              :class="`c-stacked-bar__seg--k${part.slot}`"
            ></span>
            <span class="c-stacked-bar__pct">{{ shareText(part) }}</span>
            <CEllipsis class="c-stacked-bar__cat">{{ part.label }}</CEllipsis>
          </li>
        </ul>
      </template>
    </CLoading>

    <!-- Outside the part that turns inert and busy, so it is heard. -->
    <span
      class="c-stacked-bar__spoken c-visually-hidden"
      aria-live="polite"
      >{{ spoken }}</span
    >
  </div>
</template>

<style scoped>
  .c-stacked-bar {
    /* Its readout's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
    min-width: 0;
  }

  .c-stacked-bar__frame {
    position: relative;
    margin-bottom: var(--stack-key-gap);
  }

  .c-stacked-bar__bar {
    display: flex;
    gap: var(--stack-seg-gap);
    align-items: stretch;
    height: var(--stack-h);
    animation: c-stack-wipe 600ms var(--ease-precise) both;
  }

  .c-stacked-bar__seg {
    position: relative;
    display: block;
    flex: 1 1 0;
    min-width: var(--stack-seg-min-w);
    background: var(--stack-k1);
    transition: flex-grow 600ms var(--ease-precise);
  }

  .c-stacked-bar__seg:first-child {
    border-radius: var(--stack-radius) 0 0 var(--stack-radius);
  }

  .c-stacked-bar__seg:last-child {
    border-radius: 0 var(--stack-radius) var(--stack-radius) 0;
  }

  .c-stacked-bar__seg:only-child {
    border-radius: var(--stack-radius);
  }

  .c-stacked-bar__seg--k1 {
    background: var(--stack-k1);
  }

  .c-stacked-bar__seg--k2 {
    background: var(--stack-k2);
  }

  .c-stacked-bar__seg--k3 {
    background: var(--stack-k3);
  }

  .c-stacked-bar__seg--k4 {
    background: var(--stack-k4);
  }

  .c-stacked-bar__seg--k5 {
    background: var(--stack-k5);
    box-shadow: var(--stack-k5-ring);
  }

  .c-stacked-bar__bar--sequence .c-stacked-bar__seg--k2,
  .c-stacked-bar__key--sequence .c-stacked-bar__seg--k2 {
    background: var(--stack-seq-k2);
  }

  .c-stacked-bar__bar--sequence .c-stacked-bar__seg--k3,
  .c-stacked-bar__key--sequence .c-stacked-bar__seg--k3 {
    background: var(--stack-seq-k3);
  }

  .c-stacked-bar__bar--sequence .c-stacked-bar__seg--k4,
  .c-stacked-bar__key--sequence .c-stacked-bar__seg--k4 {
    background: var(--stack-seq-k4);
  }

  .c-stacked-bar__bar--sequence .c-stacked-bar__seg--k5,
  .c-stacked-bar__key--sequence .c-stacked-bar__seg--k5 {
    background: var(--stack-seq-k5);
  }

  /* The legend under the bar: share and name for every part, in bar order. */
  .c-stacked-bar__key {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(var(--stack-key-min-w), 1fr)
    );
    gap: var(--stack-key-row-gap) var(--space-4);
    padding: 0;
    margin: 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-meta);
    line-height: 1.4;
    list-style: none;
  }

  .c-stacked-bar__key-item {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    min-width: 0;
  }

  /* Its colour comes from the segment class it shares. */
  .c-stacked-bar__swatch {
    flex: none;
    width: var(--stack-swatch);
    height: var(--stack-swatch);
    border-radius: var(--radius-sm);
  }

  .c-stacked-bar__pct {
    min-width: 3ch;
    font-family: var(--font-mono);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--stack-pct-fg);
  }

  .c-stacked-bar__cat {
    min-width: 0;
    color: var(--stack-cat-fg);
  }

  @keyframes c-stack-wipe {
    from {
      clip-path: inset(0 100% 0 0);
    }

    to {
      clip-path: inset(0 0 0 0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-stacked-bar__bar,
    .c-stacked-bar__seg {
      transition: none;
      animation: none;
    }
  }

  .c-stacked-bar__bar:focus-visible {
    border-radius: var(--stack-radius);
    /* Transparent first: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* Forced colours paint every ground the page's: the parts take system
     colours instead, each framed, so they stay apart on any scheme. */
  @media (forced-colors: active) {
    .c-stacked-bar__seg,
    .c-stacked-bar__swatch {
      forced-color-adjust: none;
      outline: var(--bw-hair) solid CanvasText;
      outline-offset: calc(-1 * var(--bw-hair));
    }

    .c-stacked-bar .c-stacked-bar__seg--k1 {
      background: CanvasText;
    }

    .c-stacked-bar .c-stacked-bar__seg--k2 {
      background: Highlight;
    }

    .c-stacked-bar .c-stacked-bar__seg--k3 {
      background: LinkText;
    }

    .c-stacked-bar .c-stacked-bar__seg--k4 {
      background: GrayText;
    }

    .c-stacked-bar .c-stacked-bar__seg--k5 {
      background: Canvas;
    }
  }
</style>
