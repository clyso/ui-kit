<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { useLocaleCode } from '../../i18n/useLocale';
  import type { ChartLabels, GaugeDetail } from '../../types/chart';
  import ChartReadoutHead from '../charts/ChartReadoutHead.vue';
  import { useChartLabels } from '../charts/labels';
  import { percentText } from '../charts/scale';
  import CLoading from '../CLoading/CLoading.vue';
  import CText from '../CText/CText.vue';
  import CTooltip from '../CTooltip/CTooltip.vue';

  // Native attributes (`HTMLAttributes`) go to its `<figure>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The current value, in the same unit as `max`. `null` means there is
     * no reading: the gauge says "no data", never 0%.
     */
    value: number | null;

    /** The value of a full ring: a quota, the size of a disk, or 100 for a percentage. */
    max?: number;

    /**
     * Where danger starts, in percent of `max`. The part of the ring above
     * it is marked in pink, and the value turns red when it goes past it.
     */
    threshold?: number;

    /** What is measured, shown in small capitals under the ring ("Storage used"). */
    label: string;

    /** A line under the percentage with the value in its unit ("847 / 1322 TiB"). */
    sub?: string;

    /**
     * Exact values for a tooltip that opens on hover and on focus, such as
     * used, free and the limit. When they are given, the gauge can be
     * focused with the keyboard.
     */
    details?: GaugeDetail[];

    /**
     * Shows that the value is loading. When there is no value yet, the ring
     * is empty and says "Loading". When a value is already on screen, as
     * during a refresh, the ring stays in place, dimmed and out of reach of
     * the mouse and the keyboard, and a spinner takes the place of the
     * number in its middle, so the gauge keeps its size. As in `CLoading`,
     * the spinner appears after 200 ms and stays for at least 300 ms.
     */
    loading?: boolean;

    /**
     * The language used to write the percentage ("79,6 %" in German), as a
     * language tag such as `de`. When left out, the app's language (the
     * `code` of its locale) is used; when the app has set no locale, the
     * browser's language.
     */
    locale?: string;

    /**
     * Replaces some of the gauge's built-in words, such as what a screen
     * reader hears, with your own. The words you leave out come from the
     * current locale.
     */
    labels?: Partial<ChartLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    max: 100,
    threshold: 80,
    sub: undefined,
    details: undefined,
    loading: false,
    locale: undefined,
    labels: () => ({}),
  });

  // Its own `locale`, else the app's; a tag the browser does not take
  // reads in the browser's language.
  const localeCode = useLocaleCode();
  const lang = computed(() => usableLocale(props.locale ?? localeCode.value));

  const text = useChartLabels(() => props.labels);

  // No reading to show. While one loads, the empty ring says so; a
  // reading on screen stays through a refresh, under CLoading's veil.
  const empty = computed(
    () =>
      props.value === null || !Number.isFinite(props.value) || !(props.max > 0),
  );

  // The real share, over 100 when past the maximum; the ring stops full.
  // Rounded past float noise (0.56 of 0.7 is 80, not 80.00000000000001),
  // and never below nothing.
  const raw = computed(() =>
    empty.value
      ? 0
      : Math.max(
          0,
          Math.round(((props.value as number) / props.max) * 100 * 1e9) / 1e9,
        ),
  );
  // The ring is drawn as a circle with a path length of 100: a dash of n
  // is n percent of it.
  const percent = computed(() => Math.min(100, Math.max(0, raw.value)));
  // A threshold that is no number is the default's; one past 100 draws no
  // zone, and the reading turns red only past it.
  const limit = computed(() =>
    Number.isFinite(props.threshold) ? props.threshold : 80,
  );
  const zone = computed(() => Math.min(100, Math.max(0, limit.value)));
  const over = computed(() => !empty.value && raw.value > limit.value);

  // Whole percents, but never one that says the wrong thing: under 1 is
  // "<1", past 999 is ">999", and a reading that would round across the
  // threshold or onto it or onto 100 without being there keeps a decimal,
  // or two.
  const shown = computed(() => {
    const value = raw.value;

    if (value > 0 && value < 1) {
      return '<1';
    }

    if (value > 999) {
      return '>999';
    }

    const wrong = (rounded: number) =>
      rounded !== value &&
      (rounded > limit.value !== value > limit.value ||
        rounded === limit.value ||
        rounded === 100);

    for (const step of [1, 10, 100]) {
      const rounded = Math.round(value * step) / step;

      if (!wrong(rounded)) {
        return String(rounded);
      }
    }

    // Still on the line at a hundredth: the hundredth on the reading's side.
    const near = Math.round(value * 100) / 100;

    return String(
      near > value
        ? Math.floor(value * 100) / 100
        : Math.ceil(value * 100) / 100,
    );
  });

  // The ring fills once on first show; after that a new value eases.
  const building = ref(true);
  let buildTimer: ReturnType<typeof setTimeout> | undefined;

  onMounted(() => {
    buildTimer = setTimeout(() => (building.value = false), 650);
  });
  onBeforeUnmount(() => clearTimeout(buildTimer));

  // The reading in the gauge's language: the number ("79,6"), and with its
  // sign for a screen reader ("79,6 %").
  const number = computed(() =>
    shown.value.replace(/[\d.]+/, (digits) =>
      new Intl.NumberFormat(lang.value, { maximumFractionDigits: 2 }).format(
        Number(digits),
      ),
    ),
  );
  const spokenPercent = computed(() => {
    const sign = /^[<>]/.test(shown.value) ? shown.value[0] : '';

    return (
      sign + percentText(Number(shown.value.replace(/^[<>]/, '')), lang.value)
    );
  });
  const missing = computed(() =>
    props.loading ? text.value.loading : text.value.noData,
  );

  // For assistive technology: the same reading as the text (to a tenth
  // where the text is a sign), the maximum stretched when past it.
  const now = computed(() => {
    const reading = Number(shown.value);

    return Number.isFinite(reading) ? reading : Math.round(raw.value * 10) / 10;
  });
</script>

<template>
  <CTooltip
    :disabled="!details?.length"
    :keyboard="!!details?.length"
    placement="top"
  >
    <figure
      class="c-gauge"
      :class="{
        'c-gauge--over': over,
        'c-gauge--empty': empty,
        'c-gauge--building': building,
      }"
      :role="empty ? 'img' : 'meter'"
      :aria-label="empty ? `${label}: ${missing}` : label"
      :aria-busy="loading || undefined"
      :aria-valuenow="empty ? undefined : now"
      :aria-valuetext="
        empty
          ? undefined
          : [
              spokenPercent,
              sub,
              zone < 100 ? text.gaugeLimit(percentText(limit, lang)) : '',
            ]
              .filter(Boolean)
              .join(', ')
      "
      :aria-valuemin="empty ? undefined : 0"
      :aria-valuemax="empty ? undefined : Math.max(100, now)"
      :tabindex="details?.length ? 0 : undefined"
    >
      <!-- The veil over the ring only: the label stays as it is. Busy is
           announced on the meter, whose inside a reader does not go into.
           The spinner stands in the ring's middle, so the reading steps
           aside while it spins; the ring keeps showing the old value. -->
      <CLoading
        v-slot="{ spinning }"
        :loading="loading && !empty"
      >
        <div class="c-gauge__dial">
          <svg
            viewBox="0 0 144 144"
            aria-hidden="true"
          >
            <circle
              class="c-gauge__track"
              cx="72"
              cy="72"
              r="68"
              pathLength="100"
              :stroke-dasharray="`${zone} 100`"
              transform="rotate(-90 72 72)"
            />
            <circle
              v-if="zone < 100"
              class="c-gauge__zone"
              cx="72"
              cy="72"
              r="68"
              pathLength="100"
              :stroke-dasharray="`${100 - zone} 100`"
              :stroke-dashoffset="-zone"
              transform="rotate(-90 72 72)"
            />
            <circle
              v-if="!empty && percent > 0"
              class="c-gauge__value"
              cx="72"
              cy="72"
              r="68"
              pathLength="100"
              :stroke-dasharray="`${percent} 100`"
              transform="rotate(-90 72 72)"
            />
          </svg>

          <div
            class="c-gauge__readout"
            :class="{ 'c-gauge__readout--aside': spinning }"
          >
            <span class="c-gauge__num">
              <template v-if="empty">—</template>
              <template v-else
                >{{ number }}<span class="c-gauge__unit">%</span></template
              >
            </span>
            <span
              v-if="empty || sub"
              class="c-gauge__sub"
              >{{ empty ? missing : sub }}</span
            >
          </div>
        </div>
      </CLoading>

      <figcaption class="c-gauge__label">
        <CText eyebrow>{{ label }}</CText>
      </figcaption>
    </figure>

    <template #content>
      <span class="c-gauge__tip">
        <ChartReadoutHead>{{ label }}</ChartReadoutHead>
        <span
          v-for="detail in details"
          :key="detail.label"
          class="c-gauge__tip-row"
        >
          <span>{{ detail.label }}</span>
          <span class="c-gauge__tip-val">{{ detail.value }}</span>
        </span>
      </span>
    </template>
  </CTooltip>
</template>

<style scoped>
  .c-gauge {
    /* Its readout's layer stays inside it: never over a page's sticky bar. */
    isolation: isolate;
    display: flex;
    width: fit-content;
    flex-direction: column;
    gap: var(--space-4);
    align-items: center;
    padding: var(--space-6);
    margin: 0;
    border-radius: var(--radius-md);
    outline: none;
  }

  .c-gauge:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-gauge__dial {
    position: relative;
    width: var(--gauge-size);
    height: var(--gauge-size);
  }

  .c-gauge__dial svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .c-gauge__track,
  .c-gauge__zone,
  .c-gauge__value {
    fill: none;
    stroke-width: 6;
  }

  .c-gauge__track {
    stroke: var(--gauge-track);
  }

  .c-gauge__zone {
    stroke: var(--gauge-zone);
    stroke-width: var(--gauge-zone-w);
  }

  .c-gauge__value {
    stroke: var(--gauge-value);
    stroke-linecap: round;
    transition:
      stroke-dasharray 600ms var(--ease-precise),
      stroke-width 140ms var(--ease-precise);
  }

  /* Only while first shown: an animation on the dash would hold it and
     stop later values from easing. */
  .c-gauge--building .c-gauge__value {
    animation: c-gauge-fill 600ms var(--ease-precise) both;
  }

  /* Hover and focus: the arc thickens as the tooltip opens. */
  .c-gauge[tabindex]:hover .c-gauge__value,
  .c-gauge[tabindex]:focus-visible .c-gauge__value {
    stroke-width: 8;
  }

  .c-gauge--over .c-gauge__value {
    stroke: var(--gauge-over);
  }

  .c-gauge__readout {
    position: absolute;
    inset: var(--gauge-readout-inset);
    display: flex;
    flex-direction: column;
    gap: var(--gauge-readout-gap);
    align-items: center;
    justify-content: center;
    transition: opacity var(--loading-fade) var(--ease-precise);
  }

  .c-gauge__readout--aside {
    opacity: 0;
  }

  .c-gauge__num {
    display: flex;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: var(--gauge-num-size);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.02em;
    color: var(--gauge-num-fg);
  }

  .c-gauge__unit {
    margin-left: var(--gauge-unit-gap);
    font-size: 0.55em;
    color: var(--gauge-sub-fg);
  }

  .c-gauge--over .c-gauge__num {
    color: var(--gauge-over-fg);
  }

  .c-gauge--empty .c-gauge__num {
    font-weight: 500;
    color: var(--gauge-sub-fg);
  }

  /* Wraps rather than losing its end under a reader's text spacing. */
  .c-gauge__sub {
    max-width: 100%;
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    overflow-wrap: anywhere;
    text-align: center;
    color: var(--gauge-sub-fg);
  }

  /* A caption that reads as a CText eyebrow, in the theme's colour. */
  .c-gauge__label {
    --text-eyebrow-fg: var(--gauge-sub-fg);

    max-width: var(--gauge-size);
    font-size: var(--text-eyebrow-size);
    text-align: center;
  }

  /* The tooltip's list: name and exact value per line. */
  .c-gauge__tip {
    display: grid;
    gap: var(--space-1);
    min-width: var(--gauge-tip-min-w);
  }

  .c-gauge__tip-row {
    display: flex;
    gap: var(--space-4);
    justify-content: space-between;
  }

  .c-gauge__tip-val {
    font-variant-numeric: tabular-nums;
  }

  @keyframes c-gauge-fill {
    from {
      stroke-dasharray: 0 100;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-gauge__value {
      transition: none;
      animation: none;
    }
  }

  /* Forced colours leave strokes as drawn: the system's own here. */
  @media (forced-colors: active) {
    .c-gauge__track,
    .c-gauge__zone {
      stroke: GrayText;
    }

    .c-gauge__value {
      stroke: CanvasText;
    }

    .c-gauge--over .c-gauge__value {
      stroke: Highlight;
    }
  }
</style>
