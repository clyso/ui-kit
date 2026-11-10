<script setup lang="ts">
  import {
    computed,
    provide,
    resolveComponent,
    useSlots,
    warn,
    type FunctionalComponent,
  } from 'vue';
  import { firstNode, hasContent } from '../../helpers/slots';
  import type { RouteTo } from '../../types/route';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import { STAT_CARD_TYPE_KEY } from './context';

  interface Props {
    /** What the number is, in one line: "Replication lag". */
    label?: string;

    /**
     * The number. A number is grouped ("1,204,331") and rounded to
     * `precision`; a string is shown as given. Left out, a dash: a metric
     * with no reading is not a metric reading zero — say why in `footnote`.
     */
    value?: number | string | null;

    /** Digits after the point for a number value. */
    precision?: number;

    /** After the number, on its baseline: "s", "TB", "%". */
    unit?: string;

    /**
     * What the number says about the thing measured: the rail and a faint
     * wash take its colour. Only for a state worth looking at.
     */
    type?: 'neutral' | 'info' | 'success' | 'warning' | 'error';

    /** The change since the last reading: "0.6 s", "12%". */
    delta?: string;

    /** Which way it moved: draws the arrow before `delta`. */
    trend?: 'up' | 'down' | 'flat';

    /**
     * Whether the move is good news: colours the delta. Separate from the
     * direction — lag falling is down and good, errors rising up and bad.
     */
    sentiment?: 'good' | 'bad';

    /** A line under it: what the delta compares to ("vs 1 h ago"), how it is made up. */
    footnote?: string;

    /**
     * The value is old: its age ("12 min old"). The last good value stays,
     * marked, rather than an hour-old number shown as current.
     */
    stale?: string;

    /** The card leads to a page about the number: it lifts on hover and carries an arrow. */
    to?: RouteTo;

    /** `sm` in a dense grid, `lg` for the one number a page is about. */
    size?: 'sm' | 'md' | 'lg';

    /** The number is on its way: a skeleton in its place. */
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    value: undefined,
    precision: undefined,
    unit: undefined,
    type: 'neutral',
    delta: undefined,
    trend: undefined,
    sentiment: undefined,
    footnote: undefined,
    stale: undefined,
    to: undefined,
    size: 'md',
    loading: false,
  });

  defineSlots<{
    /** The label with markup of its own. */
    label?: () => unknown;
    /** The foot with markup of its own, in place of `footnote`. */
    footer?: () => unknown;
    /** A trend line under the value: a `CSparkline`, which takes the card's colour. Not on a `sm` card. */
    chart?: () => unknown;
  }>();

  const slots = useSlots();

  // A sparkline in `#chart` takes the card's colour.
  provide(
    STAT_CARD_TYPE_KEY,
    computed(() => props.type),
  );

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

  // toLocaleString throws outside 0–20 digits.
  const digits = computed(() =>
    props.precision === undefined
      ? undefined
      : Math.min(20, Math.max(0, Math.round(props.precision))),
  );

  const shownValue = computed(() => {
    if (typeof props.value !== 'number') {
      return props.value;
    }

    return props.value.toLocaleString('en', {
      minimumFractionDigits: digits.value,
      maximumFractionDigits: digits.value ?? 20,
    });
  });

  // ── A card that is a link ──

  const NoRouterLink: FunctionalComponent = (_, { slots: linkSlots }) =>
    firstNode(linkSlots.default?.({}));

  const routerLink = computed(() => {
    if (props.to === undefined) {
      return null;
    }

    const resolved = resolveComponent('RouterLink');

    if (typeof resolved === 'string') {
      warn(
        'CStatCard: `to` needs vue-router installed; drawn as a plain link.',
      );

      return null;
    }

    return resolved;
  });

  const plainHref = computed(() =>
    typeof props.to === 'string' ? props.to : undefined,
  );
</script>

<template>
  <component
    :is="routerLink ?? NoRouterLink"
    v-slot="{ href, navigate }"
    v-bind="routerLink ? { to, custom: true } : {}"
  >
    <component
      :is="to !== undefined ? 'a' : 'div'"
      class="c-stat-card"
      :class="[
        `c-stat-card--${size}`,
        `c-stat-card--${type}`,
        {
          'c-stat-card--link': to !== undefined,
          'c-stat-card--empty': !loading && isEmpty,
          'c-stat-card--stale': stale,
        },
      ]"
      :href="to !== undefined ? (href ?? plainHref) : undefined"
      :aria-busy="loading || undefined"
      @click="navigate?.($event)"
    >
      <span class="c-stat-card__label">
        <slot name="label">{{ label }}</slot>
      </span>

      <span class="c-stat-card__value">
        <CSkeleton
          v-if="loading"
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
        v-if="has('chart') && size !== 'sm' && !loading"
        class="c-stat-card__chart"
      >
        <slot name="chart"></slot>
      </span>

      <span
        v-if="!loading && (delta || footnote || stale || has('footer'))"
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
            v-if="footnote"
            class="c-stat-card__footnote"
            >{{ footnote }}</span
          >
        </slot>
      </span>

      <span
        v-if="to !== undefined"
        class="c-stat-card__go"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </component>
  </component>
</template>

<style scoped>
  /* One number that matters: label, number, movement. The value never
     truncates: it scales with the card and shrinks before it breaks. */
  .c-stat-card {
    --_rail: var(--stat-rail);

    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
    box-sizing: border-box;
    min-width: 0;
    padding: 18px 20px 16px;
    overflow: hidden;
    font-family: var(--font-sans);
    color: inherit;
    text-decoration: none;
    container-type: inline-size;
    background: var(--stat-bg);
    background-repeat: no-repeat;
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
    height: 1px;
    pointer-events: none;
    content: '';
    background: var(--stat-sheen);
  }

  /* The rail: a 3 px edge, neutral until the number has a status. */
  .c-stat-card::before {
    position: absolute;
    inset: 0 auto 0 0;
    width: 3px;
    content: '';
    background: var(--_rail);
    transition:
      width 140ms var(--ease-precise),
      background 140ms;
  }

  .c-stat-card--info {
    --_tone: var(--info);
  }

  .c-stat-card--success {
    --_tone: var(--success);
  }

  .c-stat-card--warning {
    --_tone: var(--warning);
  }

  .c-stat-card--error {
    --_tone: var(--error);
  }

  .c-stat-card--error::before {
    width: var(--stat-rail-error-w, 3px);
  }

  /* A wash, not a fill: a few percent of the colour across the top. */
  .c-stat-card--info,
  .c-stat-card--success,
  .c-stat-card--warning,
  .c-stat-card--error {
    --_rail: var(
      --stat-rail-tone,
      linear-gradient(
        180deg,
        var(--_tone),
        color-mix(in oklab, var(--_tone) 25%, transparent)
      )
    );

    background-image: var(
      --stat-wash,
      linear-gradient(
        180deg,
        color-mix(in oklab, var(--_tone) 10%, transparent),
        transparent
      )
    );
    background-size: 100% 70%;
  }

  .c-stat-card__label {
    overflow: hidden;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-overflow: ellipsis;
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--stat-label-fg, var(--fg-3));
  }

  /* Mono 700: every digit one width, so a row of cards lines up and a
     ticking value does not shuffle. Never broken across lines. */
  .c-stat-card__value {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0.06em;
    align-items: baseline;
    font-family: var(--font-mono);
    font-size: clamp(16px, 17cqw, 40px);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.05;
    letter-spacing: -0.02em;
    overflow-wrap: normal;
    color: var(--stat-value-fg, var(--fg-1));
  }

  .c-stat-card__unit {
    margin-left: 0.3em;
    font-size: 0.4em;
    font-weight: 600;
    letter-spacing: 0.04em;
    color: var(--stat-label-fg, var(--fg-3));
  }

  .c-stat-card--empty .c-stat-card__value {
    color: var(--stat-label-fg, var(--fg-3));
  }

  .c-stat-card--stale .c-stat-card__value {
    color: var(--stat-value-fg, var(--fg-2));
  }

  .c-stat-card__chart {
    display: block;
    height: 28px;
    margin-top: 2px;
  }

  .c-stat-card__chart > :deep(.c-sparkline) {
    height: 100%;
  }

  .c-stat-card__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
  }

  .c-stat-card__delta {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    font-weight: 600;
    color: var(--stat-text-fg, var(--fg-2));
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
    color: var(--stat-good-fg, var(--success-ink));
  }

  .c-stat-card__delta--bad {
    color: var(--stat-bad-fg, var(--error-ink));
  }

  .c-stat-card__footnote {
    color: var(--stat-label-fg, var(--fg-3));
  }

  .c-stat-card__stale {
    font-weight: 600;
    color: var(--stat-stale-fg, var(--warning-ink));
  }

  /* A link: it lifts on hover, the rail widens, and the corner arrow
     fills. A card that is not a link has none of this. */
  .c-stat-card--link {
    cursor: pointer;
  }

  .c-stat-card--link .c-stat-card__foot {
    padding-right: 24px;
  }

  .c-stat-card__go {
    position: absolute;
    right: 10px;
    bottom: 12px;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    overflow: hidden;
    color: var(--stat-go-fg, var(--fg-3));
    border: var(--stat-go-frame);
    border-radius: var(--stat-go-radius, 50%);
    transition:
      transform 140ms var(--ease-precise),
      color 120ms,
      border-color 120ms,
      background-color 120ms;
  }

  .c-stat-card__go svg {
    width: 10px;
    height: 10px;
    fill: none;
    stroke: currentcolor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .c-stat-card--link:hover {
    border-color: var(--stat-frame-hover);
    box-shadow: var(--stat-shadow-hover);
    transform: var(--stat-lift, translateY(-3px));
  }

  /* The rail keeps its colour; only high contrast lights it. */
  .c-stat-card--link:hover::before {
    width: 6px;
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

  .c-stat-card--link:active {
    box-shadow: var(--stat-shadow-press, none);
    transform: none;
  }

  .c-stat-card--link:focus-visible {
    outline: none;
    box-shadow: var(--ring-out);
  }

  @keyframes c-stat-go {
    45% {
      opacity: 0;
      transform: translateX(14px);
    }

    55% {
      opacity: 0;
      transform: translateX(-14px);
    }
  }

  /* Sizes move the floor and the ceiling of the number's scale. */
  .c-stat-card--sm {
    gap: 7px;
    padding: 12px 14px 11px;
  }

  .c-stat-card--sm .c-stat-card__label {
    font-size: 9px;
    letter-spacing: 0.12em;
  }

  .c-stat-card--sm .c-stat-card__value {
    font-size: clamp(15px, 13cqw, 24px);
  }

  .c-stat-card--sm .c-stat-card__go {
    right: 8px;
    bottom: 9px;
    width: 18px;
    height: 18px;
  }

  .c-stat-card--lg {
    gap: 14px;
    padding: 24px 26px 22px;
  }

  .c-stat-card--lg .c-stat-card__label {
    font-size: 11px;
  }

  .c-stat-card--lg .c-stat-card__value {
    font-size: clamp(34px, 30cqw, 64px);
  }

  .c-stat-card--lg .c-stat-card__foot {
    font-size: var(--d-text-base);
  }

  .c-stat-card--lg .c-stat-card__chart {
    height: 44px;
  }

  .c-stat-card--lg .c-stat-card__go {
    width: 26px;
    height: 26px;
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
