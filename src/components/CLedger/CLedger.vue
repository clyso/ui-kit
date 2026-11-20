<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import type {
    LedgerFilter,
    LedgerLabels,
    LedgerRecord,
  } from '../../types/ledger';
  import CLedgerEntry from '../CLedgerEntry/CLedgerEntry.vue';
  import { toDate } from '../../helpers/time';
  import CSegmented from '../CSegmented/CSegmented.vue';

  interface Props {
    /** The records, in any order: shown newest first. */
    entries: LedgerRecord[];

    /** Over the stream, small: "Trust ledger · last 24 h · 14 entries". */
    title?: string;

    /** The filter by class: all, destructive, config, bots. */
    filterable?: boolean;

    /**
     * The entries open a detail pane: clicking one sets `v-model:selected`
     * and emits `select`.
     */
    selectable?: boolean;

    /** The language of "4 minutes ago"; left out, the browser's. */
    locale?: string;

    /** The level of each entry's heading, as the page's outline needs it. */
    level?: 2 | 3 | 4 | 5;

    /** The words, for translation. */
    labels?: Partial<LedgerLabels>;

    /**
     * Gives each entry an id, this and the record's: `ledger-` makes
     * `ledger-l-1`, the anchor a `CLedgerMention`'s `href` can point to.
     */
    idPrefix?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    filterable: true,
    selectable: false,
    locale: undefined,
    level: 3,
    labels: () => ({}),
    idPrefix: undefined,
  });

  const emit = defineEmits<{
    /**
     * An entry was opened: show its detail. Its title opens at once, a
     * click on the entry 250 ms later; a double click or a text selection
     * opens nothing.
     */
    select: [record: LedgerRecord];
  }>();

  /** The filter shown: `v-model:filter`. */
  const filter = defineModel<LedgerFilter>('filter', { default: 'all' });

  /** The id of the entry whose detail is open: `v-model:selected`. */
  const selected = defineModel<string | null>('selected', { default: null });

  const DEFAULT_LABELS: LedgerLabels = {
    all: 'All',
    destructive: 'Destructive',
    config: 'Config',
    bots: 'Bots',
    filter: 'Show',
    empty: 'Nothing recorded',
    bot: 'bot',
    high: 'High impact',
    routine: 'Routine',
  };

  const text = computed(() => ({ ...DEFAULT_LABELS, ...props.labels }));

  const filters = computed(() => [
    { value: 'all' as const, label: text.value.all },
    { value: 'destructive' as const, label: text.value.destructive },
    { value: 'config' as const, label: text.value.config },
    { value: 'bots' as const, label: text.value.bots },
  ]);

  const time = (record: LedgerRecord) =>
    toDate(record.at)?.getTime() ?? Number.NEGATIVE_INFINITY;

  // Newest first; the filter keeps a class of action, or the bots.
  const shown = computed(() =>
    props.entries
      .filter((record) => {
        switch (filter.value) {
          case 'destructive':
            return record.impact === 'destructive';

          case 'config':
            return record.impact === 'high';

          case 'bots':
            return Boolean(record.actor.bot);

          default:
            return true;
        }
      })
      .sort((a, b) => time(b) - time(a)),
  );

  // "4 minutes ago" moves on: the time is read again each minute.
  const now = ref(new Date());
  let timer: ReturnType<typeof setInterval> | undefined;

  onMounted(() => {
    timer = setInterval(() => (now.value = new Date()), 60_000);
  });

  onBeforeUnmount(() => clearInterval(timer));

  function select(record: LedgerRecord): void {
    selected.value = record.id;
    emit('select', record);
  }
</script>

<template>
  <section class="c-ledger">
    <header
      v-if="title || filterable"
      class="c-ledger__head"
    >
      <span
        v-if="title"
        class="c-ledger__title"
        >{{ title }}</span
      >
      <CSegmented
        v-if="filterable"
        v-model="filter"
        class="c-ledger__filter"
        size="sm"
        :options="filters"
        :label="text.filter"
      />
    </header>

    <ol
      v-if="shown.length"
      class="c-ledger__list"
    >
      <li
        v-for="record in shown"
        :id="idPrefix === undefined ? undefined : `${idPrefix}${record.id}`"
        :key="record.id"
        class="c-ledger__item"
      >
        <CLedgerEntry
          :record="record"
          :now="now"
          :locale="locale"
          :level="level"
          :selectable="selectable"
          :selected="selectable && selected === record.id"
          :bot-label="text.bot"
          :impact-labels="{
            destructive: text.destructive,
            high: text.high,
            routine: text.routine,
          }"
          @select="select"
        />
      </li>
    </ol>
    <p
      v-else
      class="c-ledger__empty"
    >
      {{ text.empty }}
    </p>
  </section>
</template>

<style scoped>
  .c-ledger {
    min-width: 0;
    overflow: hidden;
    color: var(--ledger-fg);
    background: var(--ledger-bg);
    border: var(--ledger-frame);
    border-radius: var(--ledger-radius);
  }

  .c-ledger__head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4) var(--space-6);
    border-bottom: var(--ledger-rule);
  }

  .c-ledger__title {
    min-width: 0;
    font-size: var(--fs-xs);
    font-weight: 700;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    overflow-wrap: anywhere;
    color: var(--ledger-head-fg);
  }

  .c-ledger__title::before {
    content: '— ';
  }

  .c-ledger__list {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-ledger__item + .c-ledger__item {
    border-top: var(--ledger-rule);
  }

  .c-ledger__empty {
    padding: var(--space-7) var(--space-6);
    margin: 0;
    font-size: var(--fs-sm);
    text-align: center;
    color: var(--ledger-meta-fg);
  }
</style>
