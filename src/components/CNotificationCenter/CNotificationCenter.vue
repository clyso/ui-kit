<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { STATUS_ICONS } from '../../helpers/statusIcons';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import type { IconName } from '../../icons/registry';
  import type {
    NotificationFilter,
    NotificationItem,
    NotificationLabels,
    NotificationType,
  } from '../../types/notification';
  import type { TabItem } from '../../types/tabs';
  import CBadge from '../CBadge/CBadge.vue';
  import CButton from '../CButton/CButton.vue';
  import CEllipsis from '../CEllipsis/CEllipsis.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import CTabs from '../CTabs/CTabs.vue';
  import CTag from '../CTag/CTag.vue';
  import CText from '../CText/CText.vue';
  import CTime from '../CTime/CTime.vue';
  import CTitle from '../CTitle/CTitle.vue';
  import ItemLink from '../link/ItemLink.vue';

  // Native attributes (`HTMLAttributes`) go to the bell's `<span>` (a
  // `CBadge`).
  interface Props extends /* @vue-ignore */ Omit<
    HTMLAttributes,
    'onSelect' | 'color'
  > {
    /**
     * The events, in any order. The panel shows them newest first, grouped by
     * day.
     */
    items: NotificationItem[];

    /**
     * Shows placeholder (skeleton) rows in the panel while the events are
     * loading.
     */
    loading?: boolean;

    /**
     * A line at the bottom of the panel, such as how long events are kept
     * ("Kept for 30 days").
     */
    note?: string;

    /**
     * The language of the times and the day headings. When left out, the app's
     * language is used (its locale's `code`), or else the browser's.
     */
    locale?: string;

    /**
     * Your own wording for the texts of the bell and the panel. Each entry you
     * set replaces the locale's text.
     */
    labels?: Partial<NotificationLabels>;
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    note: undefined,
    locale: undefined,
    labels: () => ({}),
  });

  const emit = defineEmits<{
    /**
     * Emitted when the user chooses a row; open what the event is about. The
     * panel closes. A row with an `href` also follows its link.
     */
    select: [item: NotificationItem];
    /**
     * Emitted when events have been seen: the user chose a row or pressed Mark
     * all read. Set `read` on these events in `items`.
     */
    read: [keys: (string | number)[]];
  }>();

  defineSlots<{
    /**
     * Extra controls next to Mark all read at the top of the panel, such as a
     * settings menu.
     */
    actions?: () => unknown;
    /**
     * Content at the bottom of the panel, next to `note`, such as a link to the
     * full history. `close` closes the panel.
     */
    footer?: (props: { close: () => void }) => unknown;
  }>();

  /** Whether the panel is open (`v-model:show`). */
  const show = defineModel<boolean>('show', { default: false });

  /** The selected tab (`v-model:filter`). */
  const filter = defineModel<NotificationFilter>('filter', {
    default: 'all',
  });

  const locale = useLocale();
  const localeCode = useLocaleCode();

  // The language the times, the day headings and the counts are written in.
  const code = computed(() => props.locale ?? localeCode.value);

  // The words: the app's `labels` over the locale's. The counted ones are
  // written by `counted`.
  const text = computed(() => {
    const words = locale.value.notificationCenter;

    return {
      ...words,
      ...props.labels,
      types: { ...words.types, ...props.labels.types },
    };
  });

  const ICONS: Record<NotificationType, IconName> = {
    ...STATUS_ICONS,
    mention: 'at',
  };

  const isAlert = (item: NotificationItem) =>
    item.type === 'error' || item.type === 'warning';

  const unread = computed(() => props.items.filter((item) => !item.read));

  // Only Unread is counted, as a red badge: what the reader has to look
  // at. A total on every tab is noise.
  const tabs = computed<TabItem<NotificationFilter>[]>(() => [
    { key: 'all', label: text.value.all },
    {
      key: 'unread',
      label: text.value.unread,
      count: props.loading ? null : unread.value.length,
      countColor: 'error',
    },
    { key: 'mentions', label: text.value.mentions },
    { key: 'alerts', label: text.value.alerts },
  ]);

  // A date alone (`2026-11-17`) is that day here, not midnight in London;
  // a time that cannot be read is NaN, and kept apart.
  function timeOf(item: NotificationItem): number {
    const { time } = item;
    const day =
      typeof time === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(time)
        ? time.split('-').map(Number)
        : null;

    if (!day) {
      return new Date(time).getTime();
    }

    const date = new Date(day[0], day[1] - 1, day[2]);

    // 2026-13-01 is no day: not January next year.
    return date.getMonth() === day[1] - 1 && date.getDate() === day[2]
      ? date.getTime()
      : Number.NaN;
  }

  const isDay = (item: NotificationItem) =>
    typeof item.time === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.time);

  const sortTime = (item: NotificationItem) => {
    const value = timeOf(item);

    return Number.isNaN(value) ? -Infinity : value;
  };

  const shown = computed(() =>
    props.items
      .filter((item) =>
        filter.value === 'unread'
          ? !item.read
          : filter.value === 'mentions'
            ? item.type === 'mention'
            : filter.value === 'alerts'
              ? isAlert(item)
              : true,
      )
      // Newest first; one with no readable time last.
      .sort((a, b) => {
        const diff = sortTime(b) - sortTime(a);

        return Number.isNaN(diff) ? 0 : diff;
      }),
  );

  // ── Days and times ──

  const dayKey = (date: Date) =>
    `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

  // Read when the panel opens, however it is opened, so Today is today.
  const now = ref(new Date());

  // Under the bell, as in a header; above it when the bell sits low in
  // the window (a bottom bar) and there is more room there. Never beside.
  const bell = ref<{ $el: HTMLElement } | null>(null);
  const placement = ref<'bottom-end' | 'top-end'>('bottom-end');

  function place(): void {
    const rect = bell.value?.$el.getBoundingClientRect();

    if (!rect || typeof window === 'undefined') {
      return;
    }

    const below = window.innerHeight - rect.bottom;

    placement.value =
      below < 360 && rect.top > below ? 'top-end' : 'bottom-end';
  }

  watch(
    show,
    (open) => {
      if (open) {
        now.value = new Date();
        place();
      }
    },
    { flush: 'sync' },
  );

  function dayLabel(date: Date): string {
    const today = now.value;
    const yesterday = new Date(today);

    yesterday.setDate(today.getDate() - 1);

    if (dayKey(date) === dayKey(today)) {
      return text.value.today;
    }

    if (dayKey(date) === dayKey(yesterday)) {
      return text.value.yesterday;
    }

    return new Intl.DateTimeFormat(code.value, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      ...(date.getFullYear() === today.getFullYear()
        ? {}
        : { year: 'numeric' }),
    }).format(date);
  }

  const groups = computed(() => {
    const list: { key: string; label: string; items: NotificationItem[] }[] =
      [];

    for (const item of shown.value) {
      const date = new Date(timeOf(item));
      const valid = !Number.isNaN(date.getTime());
      // No readable time: a group of its own at the end.
      const key = valid ? dayKey(date) : 'none';
      const last = list.at(-1);

      if (last?.key === key) {
        last.items.push(item);
      } else {
        list.push({
          key,
          label: valid ? dayLabel(date) : text.value.undated,
          items: [item],
        });
      }
    }

    return list;
  });

  // A word with a count: the app's template with `{count}` or function of
  // the count (plurals), else the locale's; the number written as the
  // panel's language writes it.
  function counted(key: 'bellUnread' | 'newCount', count: number): string {
    const own = props.labels[key];
    const written = new Intl.NumberFormat(code.value).format(count);

    if (typeof own === 'function') {
      return own(count);
    }

    return own === undefined
      ? locale.value.notificationCenter[key](written, count)
      : own.replace('{count}', written);
  }

  const typeName = (type: NotificationType) => text.value.types[type] ?? type;

  const bellLabel = computed(() =>
    unread.value.length
      ? counted('bellUnread', unread.value.length)
      : text.value.title,
  );

  // ── Actions ──

  function choose(
    item: NotificationItem,
    close: () => void,
    event: MouseEvent,
  ): void {
    if (!item.read) {
      emit('read', [item.key]);
    }

    // A link opened in a new tab or window: this page stays where it is.
    if (
      (item.href || item.to) &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)
    ) {
      return;
    }

    emit('select', item);
    close();
  }

  // A control that goes away with the focus on it (Mark all read disabled,
  // a row read on the Unread tab) would drop the focus to the page, where
  // Esc no longer closes the panel: it goes to the open tab instead.
  const root = ref<HTMLElement | null>(null);

  function keepFocus(): void {
    root.value
      ?.querySelector<HTMLElement>('.c-tabs__tab[aria-selected="true"]')
      ?.focus();
  }

  // The rows shown, by key: a row read in place (`item.read = true`) or
  // the list replaced both change it.
  watch(
    () => shown.value.map((item) => item.key).join('\u0000'),
    () => {
      const focused = document.activeElement;

      if (
        show.value &&
        (!focused || focused === document.body || !focused.isConnected)
      ) {
        keepFocus();
      }
    },
    { flush: 'post' },
  );

  function markAllRead(): void {
    keepFocus();
    emit(
      'read',
      unread.value.map((item) => item.key),
    );
  }

  const timeText = (item: NotificationItem) => {
    const value = timeOf(item);

    return Number.isNaN(value) ? null : value;
  };
</script>

<template>
  <CBadge
    ref="bell"
    class="c-notif-bell"
    :value="unread.length"
  >
    <CPopover
      v-model:show="show"
      :show-arrow="false"
      :placement="placement"
      :flip="false"
      flush
      :scrollable="false"
      :width="'var(--notif-w)'"
      :aria-label="text.title"
    >
      <CButton
        variant="ghost"
        icon="bell"
        :label="bellLabel"
      />

      <template #content="{ close }">
        <div
          ref="root"
          class="c-notif"
        >
          <div class="c-notif__head">
            <CTitle
              class="c-notif__title"
              :level="5"
              tag="h2"
              font="sans"
              >{{ text.title }}</CTitle
            >
            <CTag
              v-if="unread.length"
              color="error"
              >{{ counted('newCount', unread.length) }}</CTag
            >
            <div class="c-notif__actions">
              <CButton
                variant="ghost"
                size="sm"
                :disabled="!unread.length"
                @click="markAllRead"
                >{{ text.markAllRead }}</CButton
              >
              <slot name="actions"></slot>
            </div>
          </div>

          <CTabs
            v-model="filter"
            class="c-notif__tabs"
            :items="tabs"
            :aria-label="text.title"
          />

          <div class="c-notif__list">
            <CSkeleton
              v-if="loading"
              class="c-notif__loading"
              :repeat="3"
              height="36px"
              gap="16px"
              :aria-label="text.loading"
            />

            <CResult
              v-else-if="!shown.length && filter === 'unread'"
              class="c-notif__empty"
              size="sm"
              color="success"
              :title="text.caughtUp"
              :description="text.caughtUpDescription"
            />

            <CResult
              v-else-if="!shown.length"
              class="c-notif__empty"
              size="sm"
              :title="text.empty"
            />

            <template v-else>
              <div
                v-for="group in groups"
                :key="group.key"
                class="c-notif__day"
              >
                <h3 class="c-notif__day-title">
                  <CText eyebrow>{{ group.label }}</CText>
                </h3>
                <ul class="c-notif__rows">
                  <li
                    v-for="item in group.items"
                    :key="item.key"
                  >
                    <ItemLink
                      tag="button"
                      :to="item.to"
                      :href="item.href"
                      class="c-notif__row"
                      :class="[
                        `c-notif__row--${item.type}`,
                        { 'c-notif__row--unread': !item.read },
                      ]"
                      @click="choose(item, close, $event)"
                      @auxclick="
                        $event.button === 1 &&
                        (item.href || item.to) &&
                        choose(item, close, $event)
                      "
                    >
                      <span
                        class="c-notif__icon"
                        aria-hidden="true"
                      >
                        <CIcon
                          :name="ICONS[item.type]"
                          size="sm"
                        />
                      </span>
                      <span class="c-visually-hidden"
                        >{{ typeName(item.type) }}:
                      </span>
                      <span class="c-notif__body">
                        <span class="c-notif__row-title">{{ item.title }}</span>
                        <CEllipsis
                          v-if="item.description"
                          class="c-notif__meta"
                          >{{ item.description }}</CEllipsis
                        >
                      </span>
                      <span class="c-notif__end">
                        <CTime
                          v-if="timeText(item) !== null && !isDay(item)"
                          class="c-notif__time"
                          :value="timeText(item)!"
                          format="time"
                          :locale="code"
                        />
                        <CBadge
                          v-if="!item.read"
                          class="c-notif__dot"
                          dot
                          color="primary"
                          role="img"
                          :aria-label="text.unreadDot"
                        />
                      </span>
                    </ItemLink>
                  </li>
                </ul>
              </div>
            </template>
          </div>

          <div
            v-if="note || $slots.footer"
            class="c-notif__foot"
          >
            <span class="c-notif__note">{{ note }}</span>
            <slot
              name="footer"
              :close="close"
            ></slot>
          </div>
        </div>
      </template>
    </CPopover>
  </CBadge>
</template>

<style scoped>
  /* The head, the tabs and the foot stay; only the list scrolls. */
  /* The row's inset, icon column and gap: the day headings line up with
     the rows' titles from the same numbers. */
  .c-notif {
    --_row-inset: var(--space-4);
    --_icon-col: var(--notif-icon-size);
    --_row-gap: var(--space-3);

    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    font-family: var(--font-sans);
  }

  .c-notif__head {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    padding: var(--space-3) var(--space-2) var(--space-2) var(--space-4);
  }

  /* A long single word ("Benachrichtigungen") breaks rather than push
     Mark all read off the panel. */
  /* CTitle level 5 in the theme's colour. */
  .c-notif__title {
    --title-fg: var(--notif-title-fg);

    min-width: 0;
    overflow-wrap: anywhere;
  }

  .c-notif__actions {
    display: flex;
    gap: var(--notif-actions-gap);
    align-items: center;
    margin-left: auto;
  }

  /* Four tabs share the panel; where they do not fit (German on a phone)
     a long name is cut short before a count is. */
  .c-notif__tabs {
    --tabs-tab-flex: 0 1 auto;
    --tabs-label-min: 4ch;

    padding: 0 var(--space-2);
  }

  .c-notif__list {
    flex: 0 1 auto;
    max-height: var(--notif-list-max-h);
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .c-notif__loading {
    padding: var(--space-4);
  }

  .c-notif__empty {
    padding-block: var(--space-8);
  }

  /* In line with the rows' titles. */
  .c-notif__day-title {
    margin: 0;
    padding: var(--space-3) var(--_row-inset) var(--space-1)
      calc(var(--_row-inset) + var(--_icon-col) + var(--_row-gap));
    font-size: var(--text-eyebrow-size);
    --text-eyebrow-fg: var(--notif-meta-fg);
  }

  .c-notif__rows {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-notif__row {
    --_title-rest: var(--notif-row-read-fg);
    --_title: var(--_title-rest);
    --_meta: var(--notif-meta-fg);
    --_icon: var(--_icon-rest);

    display: grid;
    grid-template-columns: var(--_icon-col) minmax(0, 1fr) auto;
    gap: var(--_row-gap);
    align-items: start;
    box-sizing: border-box;
    width: 100%;
    margin: 0;
    padding: var(--notif-row-py) var(--_row-inset);
    font: inherit;
    color: var(--_title);
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    background: none;
    border: 0;
  }

  .c-notif__row--unread {
    --_title-rest: var(--notif-row-fg);
  }

  .c-notif__row:hover {
    background: var(--notif-row-hover);
    box-shadow: var(--notif-row-hover-ring);
  }

  .c-notif__row:active {
    --_title: var(--notif-press-fg, var(--_title-rest));
    --_meta: var(--notif-press-fg, var(--notif-meta-fg));
    --_icon: var(--notif-press-fg, var(--_icon-rest));
    --badge-primary-bg: var(--notif-press-fg, var(--notif-press-badge-bg));

    background: var(--notif-row-press);
  }

  .c-notif__row:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .c-notif__icon {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    width: var(--notif-icon-size);
    height: var(--notif-icon-size);
    color: var(--_icon);
    background: var(--_icon-bg);
    border: var(--notif-ic-border);
    border-radius: 50%;
  }

  .c-notif__row--success {
    --_icon-rest: var(--notif-ic-success-fg);
    --_icon-bg: var(--notif-ic-success-bg);
  }

  .c-notif__row--info {
    --_icon-rest: var(--notif-ic-info-fg);
    --_icon-bg: var(--notif-ic-info-bg);
  }

  .c-notif__row--warning {
    --_icon-rest: var(--notif-ic-warning-fg);
    --_icon-bg: var(--notif-ic-warning-bg);
  }

  .c-notif__row--error {
    --_icon-rest: var(--notif-ic-error-fg);
    --_icon-bg: var(--notif-ic-error-bg);
  }

  .c-notif__row--mention {
    --_icon-rest: var(--notif-ic-mention-fg);
    --_icon-bg: var(--notif-ic-mention-bg);
  }

  .c-notif__body {
    display: flex;
    flex-direction: column;
    gap: var(--notif-line-gap);
    min-width: 0;
  }

  .c-notif__row-title {
    overflow-wrap: anywhere;
    font-size: var(--d-text-base);
    line-height: 1.45;
    color: var(--_title);
  }

  .c-notif__meta {
    font-size: var(--d-text-sm);
    line-height: 1.4;
    color: var(--_meta);
  }

  .c-notif__end {
    display: flex;
    flex-direction: column;
    gap: var(--notif-end-gap);
    align-items: flex-end;
    padding-top: var(--notif-time-nudge);
  }

  .c-notif__time {
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--_meta);
  }

  .c-notif__foot {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    padding: var(--notif-foot-py) var(--space-4);
    border-top: var(--notif-rule);
  }

  /* Forced colours would take the unread dot away: it keeps a colour of
     the system's. */
  @media (forced-colors: active) {
    .c-notif__dot :deep(.c-badge__mark) {
      forced-color-adjust: none;
      background: Highlight;
    }
  }

  .c-notif__note {
    font-size: var(--d-text-meta);
    color: var(--notif-meta-fg);
  }
</style>
