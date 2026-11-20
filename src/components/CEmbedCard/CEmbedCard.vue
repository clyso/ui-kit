<script setup lang="ts">
  import { computed, useSlots } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { EmbedEvent, EmbedMetric, EmbedState } from '../../types/embed';
  import CCopyButton from '../CCopyButton/CCopyButton.vue';
  import CTag from '../CTag/CTag.vue';

  interface Props {
    /** What the card is about, small above it: "Cluster · Chorus". */
    kind: string;

    /**
     * The resource's full path, region and name, in mono: "eu-central ·
     * ceph-prod-03". No abbreviation the reader has to expand.
     */
    identity: string;

    /** A line under it: the version and the parts ("v 18.2.4 · 36 OSD · 5 MON"). */
    meta?: string;

    /** The state chip, and the rate that made it its colour. */
    state: EmbedState;

    /**
     * The numbers: four, each with its qualifier. In the compact card they
     * become a row of pills.
     */
    metrics?: EmbedMetric[];

    /** An incident's timeline, in place of the numbers. */
    timeline?: EmbedEvent[];

    /** The command that produced the view: anyone can run it again. */
    command: string;

    /**
     * When the card was captured: shown in UTC, ISO 8601, as a postmortem
     * asks first. A string is shown as it is.
     */
    capturedAt: Date | number | string;

    /** Who or what captured it: "capture · t.weber@example", "auto · alert". */
    capturedBy?: string;

    /** The chat unfurl: one line of identity, a summary, metric pills. */
    compact?: boolean;

    /** The copy button's label. */
    copyLabel?: string;

    /** What the copy button says once the command is on the clipboard. */
    copiedLabel?: string;

    /** What the copy button announces for a moment when the browser refused the clipboard. */
    failedLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    meta: undefined,
    metrics: () => [],
    timeline: () => [],
    capturedBy: undefined,
    compact: false,
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    failedLabel: 'Couldn’t copy',
  });

  defineSlots<{
    /** The compact card's summary: a sentence or two, names in bold. */
    default?: () => unknown;
  }>();

  // 2026-05-15 09:42:01 UTC: the same in every viewer's zone.
  const stamp = computed(() => {
    if (typeof props.capturedAt === 'string') {
      return props.capturedAt;
    }

    const date = new Date(props.capturedAt);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return `${date.toISOString().slice(0, 19).replace('T', ' ')} UTC`;
  });

  const iso = computed(() => {
    const date = new Date(props.capturedAt);

    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  });

  // A slot passed but empty does not count (a wrapper that always forwards
  // it). Slots are not reactive: read on every render.
  const slots = useSlots();
  const ownSlot = (): boolean => hasContent(slots.default?.());
</script>

<template>
  <article
    class="c-embed"
    :class="[`c-embed--${state.type}`, { 'c-embed--compact': compact }]"
    :aria-label="`${kind}: ${identity}, ${state.label}`"
  >
    <!-- 1 · identity, 2 · state -->
    <header class="c-embed__head">
      <div class="c-embed__who">
        <span class="c-embed__kind">{{ kind }}</span>
        <span class="c-embed__identity">{{ identity }}</span>
        <span
          v-if="meta"
          class="c-embed__meta"
          >{{ meta }}</span
        >
      </div>
      <div class="c-embed__state">
        <CTag
          :type="state.type"
          dot
          :live="state.type === 'success'"
          >{{ state.label }}</CTag
        >
        <span
          v-if="state.detail"
          class="c-embed__detail"
          >{{ state.detail }}</span
        >
      </div>
    </header>

    <p
      v-if="compact && ownSlot()"
      class="c-embed__summary"
    >
      <slot></slot>
    </p>

    <!-- 3 · numbers, or the incident's timeline -->
    <ol
      v-if="timeline.length"
      class="c-embed__timeline"
    >
      <li
        v-for="event in timeline"
        :key="`${event.time}-${event.text}`"
      >
        <span class="c-embed__time">{{ event.time }}</span>
        <span>{{ event.text }}</span>
      </li>
    </ol>
    <dl
      v-else-if="metrics.length && !compact"
      class="c-embed__metrics"
    >
      <div
        v-for="metric in metrics"
        :key="metric.label"
        class="c-embed__metric"
      >
        <dt class="c-embed__label">{{ metric.label }}</dt>
        <dd class="c-embed__value">{{ metric.value }}</dd>
        <dd
          v-if="metric.sub"
          class="c-embed__sub"
        >
          {{ metric.sub }}
        </dd>
      </div>
    </dl>
    <ul
      v-else-if="metrics.length"
      class="c-embed__pills"
    >
      <li
        v-for="metric in metrics"
        :key="metric.label"
        class="c-embed__pill"
      >
        <b>{{ metric.value }}</b> {{ metric.label }}
      </li>
    </ul>

    <!-- 4 · command, 5 · capture stamp -->
    <footer class="c-embed__foot">
      <code class="c-embed__command">{{ command }}</code>
      <CCopyButton
        class="c-embed__copy"
        :value="command"
        :label="copyLabel"
        :copied-label="copiedLabel"
        :failed-label="failedLabel"
        variant="ghost"
        size="xs"
      />
      <span class="c-embed__stamp">
        <time :datetime="iso">{{ stamp }}</time>
        <template v-if="capturedBy"> · {{ capturedBy }}</template>
      </span>
    </footer>
  </article>
</template>

<style scoped>
  .c-embed {
    box-sizing: border-box;
    display: grid;
    gap: var(--space-4);
    min-width: 0;
    padding: var(--space-5);
    color: var(--embed-fg);
    background: var(--embed-bg);
    border: var(--embed-frame);
    border-radius: var(--embed-radius);
  }

  .c-embed--warning {
    border-color: var(--embed-warning-border);
  }

  .c-embed--error {
    border-color: var(--embed-error-border);
    box-shadow: inset var(--embed-rail-w) 0 0 var(--embed-error-border);
  }

  .c-embed__head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-5);
    align-items: flex-start;
    justify-content: space-between;
  }

  .c-embed__who {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .c-embed__kind,
  .c-embed__label {
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--embed-label-fg);
  }

  /* Big enough to read at half size: a screenshot is cropped and shrunk. */
  .c-embed__identity {
    font-family: var(--font-mono);
    font-size: var(--fs-md);
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .c-embed__meta,
  .c-embed__detail,
  .c-embed__sub,
  .c-embed__stamp {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--embed-meta-fg);
  }

  .c-embed__state {
    display: grid;
    gap: var(--space-1);
    justify-items: end;
  }

  .c-embed__summary {
    margin: 0;
    font-size: var(--fs-sm);
    line-height: 1.5;
    color: var(--embed-text-fg);
  }

  .c-embed__metrics {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(96px, 1fr));
    gap: var(--space-4);
    margin: 0;
  }

  .c-embed__metric {
    display: grid;
    gap: 2px;
    align-content: start;
    min-width: 0;
  }

  .c-embed__metric dd {
    margin: 0;
  }

  .c-embed__value {
    font-family: var(--font-mono);
    font-size: var(--fs-h4);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }

  .c-embed__timeline {
    display: grid;
    gap: var(--space-2);
    padding: 0;
    margin: 0;
    font-size: var(--fs-sm);
    list-style: none;
  }

  .c-embed__timeline li {
    display: grid;
    grid-template-columns: 9ch minmax(0, 1fr);
    gap: var(--space-3);
  }

  .c-embed__time {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--embed-meta-fg);
  }

  .c-embed__pills {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-embed__pill {
    padding: 2px var(--space-2);
    font-size: var(--fs-xs);
    color: var(--embed-text-fg);
    border: var(--embed-pill-frame);
    border-radius: var(--radius-full, 999px);
  }

  .c-embed__pill b {
    font-family: var(--font-mono);
    color: var(--embed-fg);
  }

  /* The provenance: never cropped by a hover, always in the picture. */
  .c-embed__foot {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
    align-items: center;
    padding-top: var(--space-3);
    border-top: var(--embed-rule);
  }

  .c-embed__command {
    flex: 1 1 260px;
    min-width: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    overflow-wrap: anywhere;
    color: var(--embed-fg);
  }

  .c-embed__stamp {
    flex-basis: 100%;
  }

  .c-embed--compact {
    gap: var(--space-3);
    padding: var(--space-4);
  }
</style>
