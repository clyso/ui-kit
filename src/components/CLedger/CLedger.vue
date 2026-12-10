<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type {
    LedgerFilter,
    LedgerLabels,
    LedgerRecord,
  } from '../../types/ledger';
  import CLoading from '../CLoading/CLoading.vue';
  import CResult from '../CResult/CResult.vue';
  import CLedgerEntry from '../CLedgerEntry/CLedgerEntry.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import { toDate } from '../../helpers/time';
  import CSegmented from '../CSegmented/CSegmented.vue';
  import CText from '../CText/CText.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<section>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'onSelect'
  > {
    /** The records, in any order: shown newest first. */
    data: LedgerRecord[];

    /** Over the stream, small: "Trust ledger · last 24 h · 14 entries". */
    title?: string;

    /** The filter by class: all, destructive, config, bots. */
    showFilter?: boolean;

    /**
     * The entries open a detail pane: clicking one sets `v-model:selected-key`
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
     * `ledger-l-1`, the anchor a `CPersona`'s `href` can point to.
     */
    idPrefix?: string;

    /**
     * Waiting for records. With none yet: skeleton entries in the list's
     * place, the title and the filter in place. With entries on screen (a
     * refresh): they stay in place, dimmed and out of reach under a spinner
     * (as `CLoading`: after 200 ms, held at least 300 ms), so the ledger
     * keeps its height; the title and the filter stay live.
     */
    loading?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    showFilter: true,
    selectable: false,
    locale: undefined,
    level: 3,
    labels: () => ({}),
    idPrefix: undefined,
    loading: false,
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

  /** The id of the entry whose detail is open: `v-model:selected-key`. */
  const selected = defineModel<string | null>('selectedKey', {
    default: null,
  });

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
    props.data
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
      v-if="title || showFilter"
      class="c-ledger__head"
    >
      <CText
        v-if="title"
        class="c-ledger__title"
        eyebrow
        >{{ title }}</CText
      >
      <CSegmented
        v-if="showFilter"
        v-model="filter"
        class="c-ledger__filter"
        size="sm"
        :options="filters"
        :aria-label="text.filter"
      />
    </header>

    <!-- No records yet: three entries' room, as many lines as an entry
         with its reason and facts; twice as many where an entry stacks its
         parts. Entries on screen stay through a refresh, under CLoading's
         veil. -->
    <CSkeleton
      v-if="loading && data.length === 0"
      gap="0"
      aria-busy="true"
    >
      <div
        v-for="n in 3"
        :key="n"
        class="c-ledger__item c-ledger__waiting"
      >
        <CSkeleton
          type="text"
          :repeat="5"
        />
        <CSkeleton
          class="c-ledger__waiting-more"
          type="text"
          :repeat="5"
        />
      </div>
    </CSkeleton>

    <CLoading
      v-else
      :loading="loading"
    >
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
            :bot-text="text.bot"
            :impact-labels="{
              destructive: text.destructive,
              high: text.high,
              routine: text.routine,
            }"
            @select="select"
          />
        </li>
      </ol>
      <CResult
        v-else
        class="c-ledger__empty"
        size="sm"
        icon="audit"
        :title="text.empty"
      />
    </CLoading>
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

  /* A CText eyebrow in the theme's colour. */
  .c-ledger__title {
    --text-eyebrow-fg: var(--ledger-head-fg);

    min-width: 0;
    overflow-wrap: anywhere;
  }

  .c-ledger__list {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-ledger__item + .c-ledger__item {
    border-top: var(--ledger-rule);
  }

  /* A skeleton entry: an entry's padding, lines of its text. */
  .c-ledger__waiting {
    padding: var(--space-5) var(--space-6);
    container-type: inline-size;
  }

  /* An entry stacks when, what and who under 640px: twice the lines. */
  .c-ledger__waiting > .c-ledger__waiting-more {
    display: none;
  }

  @container (max-width: 640px) {
    .c-ledger__waiting > .c-ledger__waiting-more {
      display: flex;
    }
  }
</style>
