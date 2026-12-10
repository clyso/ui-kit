<script setup lang="ts">
  import { computed, onBeforeUnmount, ref, useId } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { relativeTime, toDate, utcStamp } from '../../helpers/time';
  import type { LedgerImpact, LedgerRecord } from '../../types/ledger';
  import CAvatar from '../CAvatar/CAvatar.vue';
  import CText from '../CText/CText.vue';
  import { cancel, later } from './pending';

  // Native attributes (`HTMLAttributes`) go to its root `<article>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'onSelect'> {
    /** The record: when, what, why, who. */
    record: LedgerRecord;

    /**
     * The time "ago" is counted from. Left out, the moment the entry was
     * drawn; `CLedger` passes its own, which moves on each minute.
     */
    now?: Date | number;

    /** The language of "4 minutes ago"; left out, the browser's. */
    locale?: string;

    /**
     * The entry opens a detail pane: it can be clicked and reached with
     * Tab, and says so when it is the one open.
     */
    selectable?: boolean;

    /** The entry whose detail pane is open. */
    selected?: boolean;

    /** After a bot's name, so it is never taken for a person. */
    botText?: string;

    /** The level of the target's heading, as the page's outline needs it. */
    level?: 2 | 3 | 4 | 5;

    /**
     * The entry's class as a screen reader hears it, which the colour
     * alone does not say, for translation: `destructive` ("Destructive"),
     * `high` ("High impact"), `routine` ("Routine"). A class left out keeps
     * its English word.
     */
    impactLabels?: Partial<Record<LedgerImpact, string>>;
  }

  const props = withDefaults(defineProps<Props>(), {
    now: undefined,
    locale: undefined,
    selectable: false,
    selected: false,
    botText: 'bot',
    level: 3,
    impactLabels: () => ({}),
  });

  const IMPACT_LABELS: Record<LedgerImpact, string> = {
    destructive: 'Destructive',
    high: 'High impact',
    routine: 'Routine',
  };

  const impactText = computed(
    () =>
      props.impactLabels[props.record.impact] ??
      IMPACT_LABELS[props.record.impact],
  );

  const emit = defineEmits<{
    /**
     * Open its detail: the title pressed (at once), or the entry clicked
     * (250 ms later; a double click or a text selection opens nothing).
     */
    select: [record: LedgerRecord];
  }>();

  // Read once when drawn, unless the ledger passes the time.
  const drawn = ref(new Date());
  const reference = computed(() =>
    props.now === undefined ? drawn.value : new Date(props.now),
  );

  const date = computed(() => toDate(props.record.at));
  const stamp = computed(() =>
    date.value
      ? utcStamp(date.value, reference.value)
      : String(props.record.at),
  );
  const relative = computed(() =>
    date.value ? relativeTime(date.value, reference.value, props.locale) : '',
  );

  function select(): void {
    if (props.selectable) {
      emit('select', props.record);
    }
  }

  // A click opens a moment later: a double click selects a word (an IP, a
  // hash) instead, and a click that ends a drag-selection copies, not opens.
  // One click waits at a time, page-wide: the last one clicked wins.
  // This entry's own click, so unmounting drops only it, never a newer one.
  let mine: ReturnType<typeof later> | undefined;

  function onClick(event: MouseEvent): void {
    cancel();
    mine = undefined;

    if (!props.selectable || event.detail > 1) {
      return;
    }

    mine = later(() => {
      mine = undefined;

      if (!window.getSelection?.()?.toString()) {
        select();
      }
    }, 250);
  }

  // The title opens at once, and drops any row click still waiting.
  function onTitle(event: MouseEvent): void {
    cancel();
    mine = undefined;

    if (event.detail <= 1) {
      select();
    }
  }

  onBeforeUnmount(() => {
    if (mine !== undefined) {
      cancel(mine);
    }
  });

  // The title's button is described by the action and the time, so two
  // entries for one resource never sound the same.
  const id = useId();
</script>

<template>
  <article
    class="c-ledger-entry"
    :class="[
      `c-ledger-entry--${record.impact}`,
      {
        'c-ledger-entry--selectable': selectable,
        'c-ledger-entry--selected': selectable && selected,
      },
    ]"
    @click="onClick"
  >
    <div class="c-ledger-entry__grid">
      <!-- when -->
      <p class="c-ledger-entry__when">
        <time
          :id="`${id}-time`"
          class="c-ledger-entry__abs"
          dir="ltr"
          :datetime="date?.toISOString()"
          >{{ stamp }}</time
        >
        <span
          v-if="relative"
          class="c-ledger-entry__rel"
          :lang="locale"
          >{{ relative }}</span
        >
      </p>

      <!-- what, why -->
      <div class="c-ledger-entry__what">
        <!-- The class, which the colour shows, for a screen reader. -->
        <span
          :id="`${id}-impact`"
          class="c-ledger-entry__sr c-visually-hidden"
          >{{ impactText }}</span
        >
        <span
          :id="`${id}-action`"
          class="c-ledger-entry__action"
          >{{ record.action }}</span
        >
        <component
          :is="`h${level}`"
          class="c-ledger-entry__target"
        >
          <button
            v-if="selectable"
            type="button"
            class="c-ledger-entry__open"
            :aria-current="selected ? 'true' : undefined"
            :aria-describedby="`${id}-impact ${id}-action ${id}-time`"
            @click.stop="onTitle"
          >
            {{ record.target }}
          </button>
          <template v-else>{{ record.target }}</template>
        </component>
        <CText
          v-if="record.reason"
          class="c-ledger-entry__why"
          tag="p"
          size="sm"
        >
          <q>{{ record.reason }}</q>
        </CText>
        <ul
          v-if="record.facts?.length"
          class="c-ledger-entry__facts"
        >
          <li
            v-for="(fact, index) in record.facts"
            :key="index"
          >
            {{ fact }}
          </li>
        </ul>
      </div>

      <!-- who -->
      <div class="c-ledger-entry__who">
        <CAvatar
          class="c-ledger-entry__avatar"
          :class="{ 'c-ledger-entry__avatar--bot': record.actor.bot }"
          :name="record.actor.name"
          :initials="record.actor.initials"
          decorative
        />
        <p class="c-ledger-entry__info">
          <span class="c-ledger-entry__name">{{ record.actor.name }}</span>
          <span
            v-if="record.actor.bot"
            class="c-ledger-entry__bot"
            >{{ botText }}</span
          >
          <span
            v-if="record.actor.role"
            class="c-ledger-entry__role"
            >{{ record.actor.role }}</span
          >
          <span
            v-if="record.actor.via"
            class="c-ledger-entry__via"
            >{{ record.actor.via }}</span
          >
        </p>
      </div>
    </div>
  </article>
</template>

<style scoped>
  /* A bot's avatar in the ledger's bot colour, over the avatar's tokens. */
  .c-ledger-entry__avatar--bot {
    --avatar-fg: var(--avatar-bot-fg);
    --avatar-bg: var(--avatar-bot-bg);
  }

  /* Four facets, equal weight: when · what and why · who. */
  .c-ledger-entry {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    padding: var(--space-5) var(--space-6);
    color: var(--ledger-fg);
    background: var(--ledger-routine-bg);
    border-inline-start: var(--ledger-routine-rail);
    container-type: inline-size;

    --c-ledger-meta: var(--ledger-meta-fg);
  }

  .c-ledger-entry__grid {
    display: grid;
    grid-template-columns:
      minmax(var(--ledger-when-min-w), var(--ledger-when-max-w))
      minmax(0, 1fr)
      minmax(var(--ledger-who-min-w), var(--ledger-who-max-w));
    gap: var(--space-2) var(--space-5);
    align-items: start;
  }

  /* Quiet text on a tinted row: a step darker, to keep its contrast. */
  .c-ledger-entry--destructive {
    --c-ledger-meta: var(--ledger-tinted-meta-fg);

    background: var(--ledger-destructive-bg);
    border-inline-start: var(--ledger-destructive-rail);
  }

  .c-ledger-entry--high {
    --c-ledger-meta: var(--ledger-tinted-meta-fg);

    background: var(--ledger-high-bg);
    border-inline-start: var(--ledger-high-rail);
  }

  .c-ledger-entry--selectable {
    cursor: pointer;
  }

  .c-ledger-entry--selectable:hover {
    box-shadow: var(--ledger-hover-shadow);
  }

  /* Open: a ring at the edge. Focus: the kit's ring, inside it. */
  .c-ledger-entry--selected,
  .c-ledger-entry--selected:hover {
    box-shadow: inset 0 0 0 var(--ledger-selected-w) var(--ledger-selected-ring);
  }

  .c-ledger-entry:has(.c-ledger-entry__open:focus-visible) {
    outline: var(--focus-ring-width) solid var(--focus-ring-color);
    outline-offset: var(--ledger-focus-offset);
  }

  .c-ledger-entry__when {
    display: grid;
    gap: var(--ledger-line-gap);
    margin: 0;
    font-size: var(--d-text-sm);
    color: var(--c-ledger-meta);
  }

  .c-ledger-entry__abs {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ledger-abs-fg);
  }

  .c-ledger-entry__what {
    display: grid;
    gap: var(--space-1);
    justify-items: start;
    min-width: 0;
  }

  /* The class in words, not in colour only: "DELETE · BUCKET". */
  .c-ledger-entry__action {
    max-width: 100%;
    padding: var(--ledger-verb-py) var(--space-2);
    overflow-wrap: anywhere;
    font-size: var(--d-text-sm);
    font-weight: 700;
    letter-spacing: var(--tracking-strong);
    text-transform: uppercase;
    color: var(--ledger-verb-routine-fg);
    background: var(--ledger-verb-routine-bg);
    border: var(--ledger-verb-frame);
    border-radius: var(--radius-sm);
  }

  .c-ledger-entry--destructive .c-ledger-entry__action {
    color: var(--ledger-verb-destructive-fg);
    background: var(--ledger-verb-destructive-bg);
  }

  .c-ledger-entry--high .c-ledger-entry__action {
    color: var(--ledger-verb-high-fg);
    background: var(--ledger-verb-high-bg);
  }

  .c-ledger-entry__target {
    margin: var(--space-1) 0 0;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    font-weight: 600;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  /* The whole entry answers the click; the title is what Tab reaches. */
  .c-ledger-entry__open {
    padding: 0;
    font: inherit;
    text-align: start;
    color: inherit;
    cursor: pointer;
    background: none;
    border: 0;
  }

  .c-ledger-entry__open:focus-visible {
    outline: none;
  }

  .c-ledger-entry__why {
    --text-fg: var(--ledger-why-fg);

    font-style: italic;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }

  .c-ledger-entry__facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-2);
    padding: 0;
    margin: var(--space-1) 0 0;
    font-size: var(--fs-tiny);
    list-style: none;
    color: var(--c-ledger-meta);
  }

  .c-ledger-entry__facts li {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  /* The facts in a line, a dot between them; a wrapped line starts clean. */
  .c-ledger-entry__facts li:not(:last-child)::after {
    margin-inline-start: var(--space-2);
    content: '·';
  }

  .c-ledger-entry__who {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    min-width: 0;
  }

  .c-ledger-entry__info {
    min-width: 0;
    margin: 0;
    font-size: var(--d-text-sm);
    line-height: 1.4;
    overflow-wrap: anywhere;
  }

  .c-ledger-entry__name {
    font-weight: 600;
  }

  .c-ledger-entry__bot {
    margin-inline-start: var(--space-1);
    font-size: var(--fs-tiny);
    color: var(--c-ledger-meta);
  }

  .c-ledger-entry__bot::before {
    content: '· ';
  }

  .c-ledger-entry__role,
  .c-ledger-entry__via {
    display: block;
    font-size: var(--fs-tiny);
    color: var(--c-ledger-meta);
  }

  .c-ledger-entry__via {
    margin-top: var(--ledger-line-gap);
  }

  /* Narrow: one column, when → what → who. */
  @container (max-width: 640px) {
    .c-ledger-entry__grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .c-ledger-entry__when {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
  }

  /* Forced colours drop shadows and tints: the open entry keeps a system
     outline, and only the classes that have a rail show one. */
  @media (forced-colors: active) {
    .c-ledger-entry--selected {
      outline: var(--ledger-selected-w) solid Highlight;
      outline-offset: calc(-1 * var(--ledger-selected-w));
    }

    .c-ledger-entry--routine {
      border-inline-start-color: Canvas;
    }

    /* Focus on the title itself, so the open entry keeps its outline. */
    .c-ledger-entry:has(.c-ledger-entry__open:focus-visible) {
      outline: none;
    }

    .c-ledger-entry--selected:has(.c-ledger-entry__open:focus-visible) {
      outline: var(--ledger-selected-w) solid Highlight;
    }

    .c-ledger-entry__open:focus-visible {
      outline: var(--focus-ring-width) solid CanvasText;
      outline-offset: var(--focus-ring-offset);
    }
  }
</style>
