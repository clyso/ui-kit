<script setup lang="ts">
  import { computed, inject, provide, useSlots } from 'vue';
  import type { AnchorHTMLAttributes } from 'vue';
  import { usableLocale } from '../../helpers/locale';
  import { hasContent } from '../../helpers/slots';
  import { useLocaleCode } from '../../i18n/useLocale';
  import type { RouteTo } from '../../types/route';
  import { DASHBOARD_BLOCK_KEY } from '../CDashboard/context';
  import DashboardHandle from '../CDashboard/DashboardHandle.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CLoading from '../CLoading/CLoading.vue';
  import { useFirstLoad } from '../CLoading/useLoadingOverlay';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import CText from '../CText/CText.vue';
  // A link through the kit's one link part: a RouterLink for `to`.
  import ItemLink from '../link/ItemLink.vue';
  import { STAT_CARD_TYPE_KEY } from './context';

  // Native attributes (`AnchorHTMLAttributes`) go to its root: an `<a>` with
  // `to`, else a `<div>`.
  interface Props extends /* @vue-ignore */ Omit<
    AnchorHTMLAttributes,
    'color'
  > {
    /**
     * What the number is, in one line, such as "Replication lag". Inside a
     * `CDashboard` it also names the block for screen readers.
     */
    label?: string;

    /**
     * The value to show. A number is rounded to `precision` digits (when
     * `precision` is set) and
     * written with thousands separators in the language of `locale`
     * ("1,204,331" in English, "1.204.331" in German). A string is shown as
     * it is. When the value is not set, the card shows a dash, because a
     * missing value is not the same as zero; explain the reason in `note`.
     */
    value?: number | string | null;

    /** How many digits to show after the decimal point when `value` is a number. */
    precision?: number;

    /** The language used to write the number. When not set, the app's language is used, or else the browser's. */
    locale?: string;

    /** The unit shown after the number, such as "s", "TB" or "%". */
    unit?: string;

    /**
     * The colour of the card, chosen by what the number means. The stripe
     * on the left edge and a light tint at the top take this colour. Set it
     * only when the number shows a state that needs attention.
     */
    color?: 'neutral' | 'info' | 'success' | 'warning' | 'error';

    /** How much the number has changed since the previous value, such as "0.6 s" or "12%". */
    delta?: string;

    /** The direction of the change. Shows an arrow before `delta`. */
    trend?: 'up' | 'down' | 'flat';

    /**
     * Whether the change is good or bad news; it sets the colour of
     * `delta`. It is separate from the direction: falling lag is `down` and
     * `good`, while rising errors are `up` and `bad`.
     */
    sentiment?: 'good' | 'bad';

    /** A line of text under the number, for example what `delta` is compared with ("vs 1 h ago"). */
    note?: string;

    /**
     * Marks the value as out of date and says how old it is, such as
     * "12 min old". The last known value stays visible, dimmed, so an old
     * number is never mistaken for a current one.
     */
    stale?: string;

    /** Makes the card a link to a page about the number. The card then rises on hover and shows an arrow. */
    to?: RouteTo;

    /** The size: `sm` for a dense grid, `md` by default, `lg` for the one main number of a page. */
    size?: 'sm' | 'md' | 'lg';

    /**
     * Shows that the number is loading. On the first load (the card has not
     * yet been shown without `loading`), a skeleton placeholder stands in
     * place of the number. On a later refresh, what the card shows (the
     * number or the dash, the delta, the note and the chart) stays in place,
     * dimmed and not clickable, under a spinner, so the card keeps its
     * height. As in `CLoading`, the spinner appears after 200 ms and stays
     * at least 300 ms. The label does not change.
     */
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    value: undefined,
    precision: undefined,
    locale: undefined,
    unit: undefined,
    color: 'neutral',
    delta: undefined,
    trend: undefined,
    sentiment: undefined,
    note: undefined,
    stale: undefined,
    to: undefined,
    size: 'md',
    loading: false,
  });

  defineSlots<{
    /** The label, when it needs its own markup. Replaces `label`. */
    label?: () => unknown;
    /** The line under the number, when it needs its own markup. Replaces `note`. */
    footer?: () => unknown;
    /** A small chart under the number, usually a `CSparkline`, which takes the card's colour. Not shown on a `sm` card. */
    chart?: () => unknown;
  }>();

  const slots = useSlots();

  // A sparkline in `#chart` takes the card's colour.
  provide(
    STAT_CARD_TYPE_KEY,
    computed(() => props.color),
  );

  // In a block of a `CDashboard` being edited, a grip in the card's corner
  // drags the block and takes the keys. A card inside it has no grip.
  const block = inject(DASHBOARD_BLOCK_KEY, null);
  const arranging = computed(() => block?.editable.value ?? false);

  provide(DASHBOARD_BLOCK_KEY, null);

  // Slots are not reactive: asked on every render.
  const has = (name: 'label' | 'footer' | 'chart') =>
    hasContent(slots[name]?.());

  const isEmpty = computed(
    () =>
      props.value === undefined ||
      props.value === null ||
      props.value === '' ||
      Number.isNaN(props.value),
  );

  // Until the card has been shown, a skeleton stands in for the number; a
  // refresh keeps what it shows, under CLoading's veil.
  const firstLoad = useFirstLoad(() => props.loading);

  // Intl.NumberFormat throws outside 0–20 digits.
  const digits = computed(() =>
    props.precision === undefined
      ? undefined
      : Math.min(20, Math.max(0, Math.round(props.precision))),
  );

  // The app's language when it set one, else the browser's.
  const localeCode = useLocaleCode();

  const shownValue = computed(() => {
    if (typeof props.value !== 'number') {
      return props.value;
    }

    // A wrong tag reads in the browser's language rather than throwing.
    return new Intl.NumberFormat(
      usableLocale(props.locale ?? localeCode.value),
      {
        minimumFractionDigits: digits.value,
        maximumFractionDigits: digits.value ?? 20,
      },
    ).format(props.value);
  });
</script>

<template>
  <ItemLink
    :to="to"
    class="c-stat-card"
    :class="[
      `c-stat-card--${size}`,
      `c-stat-card--${color}`,
      {
        'c-stat-card--link': to !== undefined,
        'c-stat-card--empty': !firstLoad && isEmpty,
        'c-stat-card--stale': stale,
        'c-stat-card--handle': arranging,
      },
    ]"
    :aria-busy="firstLoad || undefined"
  >
    <CText
      class="c-stat-card__label"
      eyebrow
    >
      <slot name="label">{{ label }}</slot>
    </CText>

    <!-- Value, chart and foot: what a refresh dims. The label stays. -->
    <CLoading
      :loading="loading && !firstLoad"
      size="sm"
    >
      <span class="c-stat-card__body">
        <span class="c-stat-card__value">
          <CSkeleton
            v-if="firstLoad"
            type="text"
            width="5ch"
          />
          <template v-else-if="isEmpty">—</template>
          <template v-else>
            {{ shownValue
            }}<span
              v-if="unit"
              class="c-stat-card__unit"
              >{{ unit }}</span
            >
          </template>
        </span>

        <span
          v-if="has('chart') && size !== 'sm' && !firstLoad"
          class="c-stat-card__chart"
        >
          <slot name="chart"></slot>
        </span>

        <span
          v-if="!firstLoad && (delta || note || stale || has('footer'))"
          class="c-stat-card__foot"
        >
          <span
            v-if="stale"
            class="c-stat-card__stale"
            >{{ stale }}</span
          >
          <span
            v-if="delta"
            class="c-stat-card__delta"
            :class="[
              trend && `c-stat-card__delta--${trend}`,
              sentiment && `c-stat-card__delta--${sentiment}`,
            ]"
            >{{ delta }}</span
          >
          <slot name="footer">
            <span
              v-if="note"
              class="c-stat-card__footnote"
              >{{ note }}</span
            >
          </slot>
        </span>
      </span>
    </CLoading>

    <span
      v-if="to !== undefined"
      class="c-stat-card__go"
      aria-hidden="true"
    >
      <CIcon name="arrow-right" />
    </span>

    <DashboardHandle
      v-if="block && arranging"
      class="c-stat-card__grip"
      :block="block"
      :name="label"
    />
  </ItemLink>
</template>

<style scoped>
  /* One number that matters: label, number, movement. The value never
     truncates: it scales with the card and shrinks before it breaks. */
  .c-stat-card {
    --_rail: var(--stat-rail);
    --_gap: var(--stat-gap);

    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    box-sizing: border-box;
    min-width: 0;
    padding: var(--stat-pad);
    overflow: hidden;
    font-family: var(--font-sans);
    color: inherit;
    text-decoration: none;
    container-type: inline-size;
    background: var(--stat-bg);
    border: var(--stat-frame);
    border-radius: var(--stat-radius);
    box-shadow: var(--stat-shadow);
    transition:
      border-color 140ms var(--ease-precise),
      box-shadow 140ms var(--ease-precise),
      transform 140ms var(--ease-precise);
  }

  /* A one-pixel highlight along the top edge. */
  .c-stat-card::after {
    position: absolute;
    inset: 0 0 auto;
    height: var(--bw-hair);
    pointer-events: none;
    content: '';
    background: var(--stat-sheen);
  }

  /* The rail: a 3 px edge, neutral until the number has a status. */
  .c-stat-card::before {
    position: absolute;
    inset: 0 auto 0 0;
    width: var(--bw-accent);
    content: '';
    background: var(--_rail);
    transition:
      width 140ms var(--ease-precise),
      background 140ms;
  }

  /* A coloured card: its colour washed across the top of its surface. */
  .c-stat-card--info {
    --_tone: var(--stat-info);
  }

  .c-stat-card--success {
    --_tone: var(--stat-success);
  }

  .c-stat-card--warning {
    --_tone: var(--stat-warning);
  }

  .c-stat-card--error {
    --_tone: var(--stat-error);
  }

  .c-stat-card--error::before {
    width: var(--stat-rail-error-w, var(--bw-accent));
  }

  /* The rail in the colour, fading down the edge; the wash fading out by
     70% of the height, over the card's own surface, so it reads as a tint
     of its neighbours. Worked out here, on the card, so a theme set on a
     part of the page (a class, not the root) is the one it follows. */
  .c-stat-card--info,
  .c-stat-card--success,
  .c-stat-card--warning,
  .c-stat-card--error {
    background:
      linear-gradient(
        180deg,
        color-mix(in oklab, var(--_tone) var(--stat-wash), transparent),
        transparent 70%
      ),
      var(--stat-bg);
    --_rail: var(
      --stat-rail-tone,
      linear-gradient(
        180deg,
        var(--_tone),
        color-mix(in oklab, var(--_tone) 25%, transparent)
      )
    );
  }

  /* The value, the chart and the foot, spaced as the label is from them:
     the part a refresh dims, inside CLoading. */
  .c-stat-card__body {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }

  /* A CText eyebrow in the theme's colour. */
  .c-stat-card__label {
    --text-eyebrow-fg: var(--stat-label-fg);

    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* Mono 700: every digit one width, so a row of cards lines up and a
     ticking value does not shuffle. Never broken across lines. */
  .c-stat-card__value {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.06em;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: var(--stat-value-size);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.05;
    letter-spacing: -0.02em;
    overflow-wrap: normal;
    color: var(--stat-value-fg);
  }

  .c-stat-card__unit {
    margin-left: 0.3em;
    font-size: 0.4em;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--stat-label-fg);
  }

  .c-stat-card--empty .c-stat-card__value {
    color: var(--stat-label-fg);
  }

  .c-stat-card--stale .c-stat-card__value {
    color: var(--stat-stale-value-fg);
  }

  .c-stat-card__chart {
    display: block;
    height: var(--stat-spark-h);
    margin-top: var(--stat-spark-gap);
  }

  .c-stat-card__chart > :deep(.c-sparkline) {
    height: 100%;
  }

  .c-stat-card__foot {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
  }

  .c-stat-card__delta {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    font-weight: 600;
    color: var(--stat-text-fg);
  }

  .c-stat-card__delta--up::before {
    font-size: 0.75em;
    content: '▲';
  }

  .c-stat-card__delta--down::before {
    font-size: 0.75em;
    content: '▼';
  }

  .c-stat-card__delta--flat::before {
    content: '—';
  }

  .c-stat-card__delta--good {
    color: var(--stat-good-fg);
  }

  .c-stat-card__delta--bad {
    color: var(--stat-bad-fg);
  }

  .c-stat-card__footnote {
    color: var(--stat-label-fg);
  }

  .c-stat-card__stale {
    font-weight: 600;
    color: var(--stat-stale-fg);
  }

  /* A link: it lifts on hover, the rail widens, and the corner arrow
     fills. A card that is not a link has none of this. */
  .c-stat-card--link {
    cursor: pointer;
  }

  .c-stat-card--link .c-stat-card__foot {
    padding-right: var(--space-6);
  }

  .c-stat-card__go {
    --icon-size: var(--stat-go-icon);
    --icon-stroke: 2;

    position: absolute;
    right: var(--stat-go-right);
    bottom: var(--space-3);
    display: grid;
    place-items: center;
    width: var(--stat-go-size);
    height: var(--stat-go-size);
    overflow: hidden;
    color: var(--stat-go-fg);
    border: var(--stat-go-frame);
    border-radius: var(--stat-go-radius, 50%);
    transition:
      transform 140ms var(--ease-precise),
      color 120ms,
      border-color 120ms,
      background-color 120ms;
  }

  .c-stat-card--link:hover {
    border-color: var(--stat-frame-hover);
    box-shadow: var(--stat-shadow-hover);
    /* A pixel: the card answers the pointer without jumping. */
    transform: var(--stat-lift, translateY(var(--card-lift)));
  }

  /* The rail keeps its colour; only high contrast lights it. */
  .c-stat-card--link:hover::before {
    width: var(--stat-rail-w-hover);
    background: var(--stat-rail-hover, var(--_rail));
  }

  .c-stat-card--link:hover .c-stat-card__go {
    color: var(--stat-go-fg-hover);
    background: var(--stat-go-bg-hover);
    border-color: var(--stat-go-bg-hover);
    transform: scale(1.06);
  }

  .c-stat-card--link:hover .c-stat-card__go svg {
    animation: c-stat-go 240ms var(--ease-precise);
  }

  /* Pressed, it settles back to rest: no sinking in. */
  .c-stat-card--link:active {
    box-shadow: var(--stat-shadow);
    transform: none;
  }

  .c-stat-card--link:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  @keyframes c-stat-go {
    45% {
      opacity: 0;
      transform: translateX(var(--stat-go-travel));
    }

    55% {
      opacity: 0;
      transform: translateX(calc(-1 * var(--stat-go-travel)));
    }
  }

  /* Sizes move the floor and the ceiling of the number's scale. */
  .c-stat-card--sm {
    --_gap: var(--stat-gap-sm);

    padding: var(--stat-pad-sm);
  }

  .c-stat-card--sm .c-stat-card__value {
    font-size: var(--stat-value-size-sm);
  }

  .c-stat-card--sm .c-stat-card__go {
    right: var(--space-2);
    bottom: var(--stat-go-bottom-sm);
    width: var(--stat-go-size-sm);
    height: var(--stat-go-size-sm);
  }

  .c-stat-card--lg {
    --_gap: var(--stat-gap-lg);

    padding: var(--stat-pad-lg);
  }

  .c-stat-card--lg .c-stat-card__value {
    font-size: var(--stat-value-size-lg);
  }

  .c-stat-card--lg .c-stat-card__foot {
    font-size: var(--d-text-base);
  }

  .c-stat-card--lg .c-stat-card__chart {
    height: var(--stat-spark-h-lg);
  }

  .c-stat-card--lg .c-stat-card__go {
    width: var(--stat-go-size-lg);
    height: var(--stat-go-size-lg);
  }

  /* A dashboard's block being edited: the grip that drags it in the top
     corner, the label clear of it. */
  .c-stat-card__grip {
    position: absolute;
    top: var(--space-3);
    right: var(--space-3);
  }

  .c-stat-card--handle .c-stat-card__label {
    padding-right: var(--stat-grip-room);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-stat-card--link:hover {
      transform: none;
    }

    .c-stat-card--link:hover .c-stat-card__go svg {
      animation: none;
    }
  }
</style>
