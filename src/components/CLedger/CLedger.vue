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
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import CSegmented from '../CSegmented/CSegmented.vue';
  import CText from '../CText/CText.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<section>`.
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'title' | 'onSelect'
  > {
    /** The records to show, in any order. They are always shown newest first. */
    data: LedgerRecord[];

    /** A small heading above the entries, such as "Trust ledger · last 24 h · 14 entries". */
    title?: string;

    /**
     * Shows the filter above the entries. It lets the user show all entries,
     * only destructive actions, only high-impact config changes, or only
     * the bots' actions.
     */
    showFilter?: boolean;

    /**
     * Lets the user open an entry's details. Clicking an entry sets
     * `v-model:selected-key` and emits `select`.
     */
    selectable?: boolean;

    /**
     * The language of relative times such as "4 minutes ago". When not set,
     * the app's language is used (its locale's `code`), or else the
     * browser's.
     */
    locale?: string;

    /** The heading level (`h2` to `h5`) of each entry's title. Choose it to fit the page's heading structure. */
    level?: 2 | 3 | 4 | 5;

    /** Your own words for the ledger's texts. Each word you set replaces the locale's word. */
    labels?: Partial<LedgerLabels>;

    /**
     * Gives each entry an HTML id made of this prefix and the record's id:
     * with `ledger-`, the record `l-1` gets the id `ledger-l-1`. A link,
     * such as a `CPersona`'s `href`, can then point to the entry.
     */
    idPrefix?: string;

    /**
     * Shows that the records are loading. When there are no records yet,
     * skeleton placeholders stand in place of the entries, while the title
     * and the filter are shown. When entries are already on screen (a
     * refresh), they stay in place, dimmed and not clickable, under a
     * spinner, so the ledger keeps its height. As in `CLoading`, the spinner
     * appears after 200 ms and stays at least 300 ms. The title and the
     * filter stay usable.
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
     * Emitted when the user opens an entry; show its details in response.
     * A click on the entry's title opens it at once, and a click elsewhere
     * on the entry opens it after 250 ms. A double click or selecting text
     * does not open it.
     */
    select: [record: LedgerRecord];
  }>();

  /** The selected filter: `v-model:filter`. */
  const filter = defineModel<LedgerFilter>('filter', { default: 'all' });

  /** The id of the entry whose details are open: `v-model:selected-key`. */
  const selected = defineModel<string | null>('selectedKey', {
    default: null,
  });

  const locale = useLocale();
  const localeCode = useLocaleCode();
  const code = computed(() => props.locale ?? localeCode.value);

  const text = computed(() => ({ ...locale.value.ledger, ...props.labels }));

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
            :locale="code"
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
