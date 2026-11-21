<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    watch,
  } from 'vue';
  import type { LogLevelFilter, LogLine } from '../../types/log';
  import CButton from '../CButton/CButton.vue';
  import CInput from '../CInput/CInput.vue';
  import CSegmented from '../CSegmented/CSegmented.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';

  interface Props {
    /** The lines, oldest first, as a log is written. */
    lines: LogLine[];

    /**
     * Where the newest line is drawn. `bottom` as a terminal tails;
     * `top` for a feed read from the latest down.
     */
    newest?: 'bottom' | 'top';

    /** The level filter over the lines. Off, every line shows. */
    filter?: boolean;

    /** A search field over the messages and sources: matching lines only, the match marked. */
    searchable?: boolean;

    /**
     * How many lines the log holds in all, when `lines` is only the part
     * loaded (`12,448 lines`). Left out, the lines given are counted.
     */
    total?: number;

    /** The box's height: pixels or a CSS length. The rows scroll inside it. */
    height?: number | string;

    /**
     * Long lines wrap, and every line is drawn. Off (the default), a line
     * is cut with an ellipsis, its whole text on hover, and only the lines
     * in view are drawn, so a log of a hundred thousand lines scrolls as
     * one of ten.
     */
    wrap?: boolean;

    /** Skeleton rows while the first lines load. */
    loading?: boolean;

    /** How a `Date` or epoch-milliseconds time reads. Left out, `14:08:22.184` in local time. */
    format?: (time: Date) => string;

    /** Accessible name of the log. */
    label?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    newest: 'bottom',
    filter: true,
    searchable: true,
    total: undefined,
    height: 360,
    wrap: false,
    loading: false,
    format: undefined,
    label: 'Log',
  });

  /**
   * Following the newest line: the view stays on it as lines arrive.
   * Scrolling away turns it off; scrolling back, or the button, on again.
   */
  const follow = defineModel<boolean>('follow', { default: true });

  /** The level shown: one level, or `all`. */
  const level = defineModel<LogLevelFilter>('level', { default: 'all' });

  /** The search text. */
  const search = defineModel<string>('search', { default: '' });

  const emit = defineEmits<{
    /**
     * The oldest loaded line came into view: load the ones before it and
     * prepend them to `lines`; the view keeps its place.
     */
    'load-older': [];
  }>();

  defineSlots<{
    /** In the head, after the count: actions such as Download. */
    actions?: () => unknown;
    /** In place of the line "No lines" when nothing is logged or matches. */
    empty?: () => unknown;
  }>();

  // ── What is shown ──

  const levels = [
    { value: 'all' as const, label: 'all' },
    { value: 'info' as const, label: 'info' },
    { value: 'warn' as const, label: 'warn' },
    { value: 'error' as const, label: 'error' },
    { value: 'debug' as const, label: 'debug' },
  ];

  const query = computed(() => search.value.trim().toLowerCase());

  interface Row {
    key: string;
    line: LogLine;
  }

  const filtering = computed(() => level.value !== 'all' || !!query.value);

  /**
   * The places of the lines the filter keeps, or `null` while it keeps
   * them all: a log of a hundred thousand lines is then not copied on every
   * new line, and only the rows in view are ever built.
   */
  const kept = computed<number[] | null>(() => {
    if (!filtering.value) {
      return null;
    }

    const places: number[] = [];

    props.lines.forEach((line, index) => {
      if (level.value !== 'all' && line.level !== level.value) {
        return;
      }

      if (
        query.value &&
        !line.message.toLowerCase().includes(query.value) &&
        !(line.source ?? '').toLowerCase().includes(query.value)
      ) {
        return;
      }

      places.push(index);
    });

    return places;
  });

  const shownCount = computed(() => kept.value?.length ?? props.lines.length);

  /** The place in `lines` of the n-th row shown, the newest end first or last. */
  function placeOf(n: number): number {
    const at = props.newest === 'top' ? shownCount.value - 1 - n : n;

    return kept.value ? kept.value[at]! : at;
  }

  /** Rows from the n-th to before the m-th, keyed apart. */
  function rowsBetween(from: number, to: number): Row[] {
    const rows: Row[] = [];
    const seen = new Set<string>();

    for (let n = from; n < to; n += 1) {
      const place = placeOf(n);
      const line = props.lines[place]!;
      // An id of its own, else the place; a repeated id gets its place too,
      // so two rows never share a key.
      let key = line.id === undefined ? `#${place}` : `id:${line.id}`;

      if (seen.has(key)) {
        key = `${key}#${place}`;
      }

      seen.add(key);
      rows.push({ key, line });
    }

    return rows;
  }

  const countText = computed(() => {
    if (props.loading && !props.lines.length) {
      return 'Loading…';
    }

    const all = props.total ?? props.lines.length;
    const lines = (n: number): string =>
      `${n.toLocaleString('en')} ${n === 1 ? 'line' : 'lines'}`;

    return !filtering.value
      ? lines(all)
      : `${shownCount.value.toLocaleString('en')} of ${lines(all)}`;
  });

  function pad(value: number, size = 2): string {
    return String(value).padStart(size, '0');
  }

  function timeOf(line: LogLine): string {
    const { time } = line;

    if (time === undefined || typeof time === 'string') {
      return time ?? '';
    }

    const date = time instanceof Date ? time : new Date(time);

    if (props.format) {
      return props.format(date);
    }

    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
  }

  /** The message cut round the matches, for <mark>. */
  function pieces(text: string): { text: string; match: boolean }[] {
    if (!query.value) {
      return [{ text, match: false }];
    }

    const out: { text: string; match: boolean }[] = [];
    const lower = text.toLowerCase();
    let from = 0;
    let at = lower.indexOf(query.value);

    while (at !== -1) {
      if (at > from) {
        out.push({ text: text.slice(from, at), match: false });
      }

      out.push({ text: text.slice(at, at + query.value.length), match: true });
      from = at + query.value.length;
      at = lower.indexOf(query.value, from);
    }

    if (from < text.length) {
      out.push({ text: text.slice(from), match: false });
    }

    return out;
  }

  // ── Scrolling: only the rows in view, unless they wrap ──

  const body = ref<HTMLElement | null>(null);
  const scrollTop = ref(0);
  const viewHeight = ref(0);
  const rowHeight = ref(22);
  const OVERSCAN = 12;

  // Fixed-height rows in a box of a set height: only those in view are
  // drawn. Wrapped rows, or a box as tall as its rows, draw them all.
  const virtual = computed(() => !props.wrap && props.height !== 'auto');

  const range = computed(() => {
    if (!virtual.value) {
      return { start: 0, end: shownCount.value };
    }

    const first = Math.floor(scrollTop.value / rowHeight.value) - OVERSCAN;
    const count = Math.ceil(viewHeight.value / rowHeight.value) + OVERSCAN * 2;
    const start = Math.max(0, first);

    return { start, end: Math.min(shownCount.value, start + count) };
  });

  const visible = computed(() =>
    rowsBetween(range.value.start, range.value.end),
  );

  const padTop = computed(() =>
    virtual.value ? range.value.start * rowHeight.value : 0,
  );

  const padBottom = computed(() =>
    virtual.value ? (shownCount.value - range.value.end) * rowHeight.value : 0,
  );

  const heightStyle = computed(() =>
    typeof props.height === 'number' ? `${props.height}px` : props.height,
  );

  /** Within a few pixels of the end the newest line is on. */
  function atNewest(el: HTMLElement): boolean {
    return props.newest === 'top'
      ? el.scrollTop <= 4
      : el.scrollHeight - el.scrollTop - el.clientHeight <= 4;
  }

  function atOldest(el: HTMLElement): boolean {
    return props.newest === 'top'
      ? el.scrollHeight - el.scrollTop - el.clientHeight <= rowHeight.value
      : el.scrollTop <= rowHeight.value;
  }

  /**
   * When the operator last moved the log (wheel, touch, keys, the
   * scrollbar). Only their scrolls change `follow`: the viewer's own, and the
   * browser's clamp when a filter shortens the log, do not.
   */
  let userAt = 0;
  let pointerDown = false;

  function byUser(): void {
    userAt = Date.now();
  }

  const SCROLL_KEYS = new Set([
    'ArrowUp',
    'ArrowDown',
    'PageUp',
    'PageDown',
    'Home',
    'End',
    ' ',
  ]);

  // A move toward the older lines stops following at once: a line that
  // arrives before the scroll lands must not pull the view back. A log
  // with no room that way does not move (the wheel scrolls the page past
  // a short one), and keeps following.
  function leaveNewest(): void {
    const el = body.value;
    const room = !el
      ? 0
      : props.newest === 'top'
        ? el.scrollHeight - el.clientHeight - el.scrollTop
        : el.scrollTop;

    if (follow.value && room > 0) {
      follow.value = false;
    }
  }

  function onWheel(event: WheelEvent): void {
    byUser();

    const older = props.newest === 'top' ? event.deltaY > 0 : event.deltaY < 0;

    if (older) {
      leaveNewest();
    }
  }

  const OLDER_KEYS = {
    bottom: new Set(['ArrowUp', 'PageUp', 'Home']),
    top: new Set(['ArrowDown', 'PageDown', 'End', ' ']),
  };

  function onKeydown(event: KeyboardEvent): void {
    if (!SCROLL_KEYS.has(event.key)) {
      return;
    }

    byUser();

    // End (or Home with the newest on top) goes to the newest line and
    // follows again, however fast lines arrive meanwhile.
    if (event.key === (props.newest === 'top' ? 'Home' : 'End')) {
      event.preventDefault();
      resume();
    } else if (OLDER_KEYS[props.newest].has(event.key)) {
      leaveNewest();
    }
  }

  function onTouchMove(): void {
    byUser();
    leaveNewest();
  }

  // Pressing in the log (the scrollbar, a selection) holds the view: lines
  // arriving would move what is being read or selected.
  function onPointerDown(): void {
    pointerDown = true;
    byUser();

    if (follow.value) {
      follow.value = false;
    }
  }

  function onPointerUp(): void {
    pointerDown = false;
  }

  function fromUser(): boolean {
    // A smooth key scroll runs on for a while after the key.
    return pointerDown || Date.now() - userAt < 600;
  }

  function toNewest(): void {
    const el = body.value;

    if (!el) {
      return;
    }

    el.scrollTop = props.newest === 'top' ? 0 : el.scrollHeight;
    scrollTop.value = el.scrollTop;
  }

  let askedOlder = false;

  function onScroll(): void {
    const el = body.value;

    if (!el) {
      return;
    }

    scrollTop.value = el.scrollTop;

    if (fromUser()) {
      const there = atNewest(el);

      if (there !== follow.value) {
        follow.value = there;
      }
    }

    if (atOldest(el) && !askedOlder && props.lines.length > 0) {
      askedOlder = true;
      emit('load-older');
    } else if (!atOldest(el)) {
      askedOlder = false;
    }
  }

  /** Back to the newest line, following, the focus kept in the log. */
  function resume(): void {
    follow.value = true;
    void nextTick(() => {
      toNewest();
      body.value?.focus({ preventScroll: true });
    });
  }

  // Lines arrive, by a new array or pushed into the same one: the view stays
  // on the newest while following. Older lines put before the first (newest
  // at the bottom) keep the view in place.
  let lastFirst: LogLine | undefined;
  let lastLast: LogLine | undefined;
  let lastLength = 0;

  watch(
    () => [props.lines, props.lines.length],
    async () => {
      const now = props.lines;
      const el = body.value;
      const prepended =
        lastLength > 0 &&
        now.length > lastLength &&
        now[now.length - 1] === lastLast &&
        now[0] !== lastFirst;
      const height = el?.scrollHeight ?? 0;

      lastFirst = now[0];
      lastLast = now[now.length - 1];
      lastLength = now.length;

      await nextTick();
      measureRow();

      if (prepended && el && props.newest === 'bottom') {
        el.scrollTop += el.scrollHeight - height;
        scrollTop.value = el.scrollTop;
        askedOlder = false;
      } else if (follow.value) {
        toNewest();
      }
    },
    { immediate: true },
  );

  // A new filter or search, a new end, a new layout, or the parent asking
  // to follow: back on the newest line when following.
  watch(
    [level, query, () => props.newest, () => props.wrap, follow],
    async () => {
      await nextTick();
      measureRow();

      if (follow.value) {
        toNewest();
      }
    },
  );

  let observer: ResizeObserver | undefined;

  /** The height of a real row, fractions kept, so the spacers add up. */
  function measureRow(): void {
    const row = body.value?.querySelector<HTMLElement>(
      '.c-log__row:not(.c-log__row--skeleton)',
    );
    const height = row?.getBoundingClientRect().height ?? 0;

    if (virtual.value && height > 0) {
      rowHeight.value = height;
    }
  }

  function measure(): void {
    const el = body.value;

    if (!el) {
      return;
    }

    viewHeight.value = el.clientHeight;
    measureRow();

    // A smaller box while following stays on the newest line.
    if (follow.value) {
      toNewest();
    }
  }

  onMounted(() => {
    measure();
    void nextTick(() => {
      measure();

      if (follow.value) {
        toNewest();
      }
    });

    if (typeof ResizeObserver !== 'undefined' && body.value) {
      observer = new ResizeObserver(measure);
      observer.observe(body.value);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());

  defineExpose({
    /** Scrolls to the newest line and follows again. */
    scrollToNewest: resume,
  });
</script>

<template>
  <div
    class="c-log"
    :class="{ 'c-log--wrap': wrap }"
  >
    <!-- Always there: the count, and the way back to the newest line. -->
    <div class="c-log__head">
      <CSegmented
        v-if="filter"
        v-model="level"
        class="c-log__levels"
        :options="levels"
        size="sm"
        label="Log level"
      />
      <span class="c-log__count">{{ countText }}</span>
      <CInput
        v-if="searchable"
        v-model="search"
        class="c-log__search"
        type="search"
        size="sm"
        placeholder="Search the log"
        label="Search the log"
        clearable
      />
      <span class="c-log__tail">
        <span
          v-if="follow"
          class="c-log__tailing"
          ><span
            class="c-log__dot"
            aria-hidden="true"
          ></span
          >tailing</span
        >
        <CButton
          v-else
          size="sm"
          variant="ghost"
          :icon="newest === 'top' ? 'chevron-up' : 'chevron-down'"
          @click="resume"
          >Latest</CButton
        >
      </span>
      <span
        v-if="$slots.actions"
        class="c-log__actions"
      >
        <slot name="actions"></slot>
      </span>
    </div>

    <!-- A log role, but not a live region: a fast tail would talk over
         everything. The count and Latest say what changed. -->
    <div
      ref="body"
      class="c-log__body"
      role="log"
      aria-live="off"
      :aria-label="label"
      :aria-busy="loading || undefined"
      tabindex="0"
      :style="{ height: heightStyle }"
      @scroll.passive="onScroll"
      @wheel.passive="onWheel"
      @touchmove.passive="onTouchMove"
      @keydown="onKeydown"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <template v-if="loading && !lines.length">
        <div
          v-for="n in 6"
          :key="n"
          class="c-log__row c-log__row--skeleton"
        >
          <CSkeleton
            width="11ch"
            height="0.9em"
          />
          <CSkeleton
            width="5ch"
            height="0.9em"
          />
          <CSkeleton
            width="9ch"
            height="0.9em"
          />
          <CSkeleton
            :width="`${30 + ((n * 17) % 50)}%`"
            height="0.9em"
          />
        </div>
      </template>

      <div
        v-else-if="!shownCount"
        class="c-log__empty"
      >
        <slot name="empty">{{
          lines.length ? 'No lines match.' : 'No lines yet.'
        }}</slot>
      </div>

      <template v-else>
        <div
          :style="{ height: `${padTop}px` }"
          aria-hidden="true"
        ></div>
        <div
          v-for="row in visible"
          :key="row.key"
          class="c-log__row"
          :title="wrap ? undefined : row.line.message"
        >
          <span class="c-log__time">{{ timeOf(row.line) }}</span>
          <span
            class="c-log__level"
            :class="row.line.level && `c-log__level--${row.line.level}`"
            >{{ row.line.level ?? '' }}</span
          >
          <span class="c-log__source"
            ><template
              v-for="(piece, p) in pieces(row.line.source ?? '')"
              :key="p"
              ><mark
                v-if="piece.match"
                class="c-log__match"
                >{{ piece.text }}</mark
              ><template v-else>{{ piece.text }}</template></template
            ></span
          >
          <span class="c-log__message"
            ><template
              v-for="(piece, p) in pieces(row.line.message)"
              :key="p"
              ><mark
                v-if="piece.match"
                class="c-log__match"
                >{{ piece.text }}</mark
              ><template v-else>{{ piece.text }}</template></template
            ></span
          >
        </div>
        <div
          :style="{ height: `${padBottom}px` }"
          aria-hidden="true"
        ></div>
      </template>
    </div>
  </div>
</template>

<style scoped>
  /* No container query here: a size container in a box that fits its
     content shrinks to nothing (a flex row, a grid cell of auto width). */
  .c-log {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    overflow: hidden;
    /* Mono, unlike the DS's Noto Sans: times and ids stand in
       columns and read character by character. */
    font-family: var(--font-mono);
    font-size: var(--log-size);
    line-height: 1.7;
    color: var(--log-fg);
    background: var(--log-bg);
    border: var(--log-frame);
    border-radius: var(--log-radius);
  }

  .c-log__head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
    align-items: center;
    padding: var(--space-2) var(--space-3);
    font-family: var(--font-sans);
    background: var(--log-head-bg);
    border-bottom: var(--log-rule);
  }

  .c-log__count {
    color: var(--log-muted);
    white-space: nowrap;
  }

  .c-log__search {
    flex: 0 1 220px;
    min-width: 140px;
  }

  .c-log__tail {
    display: inline-flex;
    margin-left: auto;
  }

  .c-log__tailing {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    color: var(--log-muted);
  }

  .c-log__dot {
    width: 6px;
    height: 6px;
    background: var(--log-dot);
    border-radius: 50%;
    animation: c-log-pulse 1.4s ease-in-out infinite;
  }

  .c-log__actions {
    display: inline-flex;
    gap: var(--space-1);
  }

  .c-log__body {
    box-sizing: border-box;
    padding: 6px 0;
    overflow: auto;
    overscroll-behavior: contain;
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: 2px solid transparent;
    outline-offset: -2px;
  }

  .c-log__body:focus-visible {
    box-shadow: var(--ring-in);
  }

  /* Fixed columns, so a stream reads down: time, level, source, message. */
  .c-log__row {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 13ch 6ch 12ch minmax(0, 1fr);
    gap: 14px;
    align-items: center;
    /* One height for every row, an empty one too: the rows in view are
       found by it. */
    height: var(--log-row-h);
    padding: 0 14px;
    white-space: nowrap;
  }

  .c-log__row:hover {
    background: var(--log-row-hover);
  }

  .c-log--wrap .c-log__row {
    align-items: start;
    height: auto;
    min-height: var(--log-row-h);
    padding: 2px 14px;
    white-space: normal;
  }

  .c-log__time {
    overflow: hidden;
    color: var(--log-muted);
    text-overflow: ellipsis;
  }

  .c-log__level {
    font-size: 0.9em;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-transform: uppercase;
  }

  .c-log__level--info {
    color: var(--log-info);
  }

  .c-log__level--warn {
    color: var(--log-warn);
  }

  .c-log__level--error {
    justify-self: start;
    padding: 0 var(--log-error-pad);
    color: var(--log-error);
    background: var(--log-error-bg);
  }

  .c-log__level--debug {
    color: var(--log-muted);
  }

  .c-log__source {
    overflow: hidden;
    color: var(--log-muted);
    text-overflow: ellipsis;
  }

  .c-log__message {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .c-log--wrap .c-log__message {
    overflow-wrap: anywhere;
  }

  .c-log__match {
    color: inherit;
    background: var(--log-match-bg);
    border-radius: 2px;
  }

  .c-log__empty {
    padding: var(--space-6) var(--space-4);
    font-family: var(--font-sans);
    color: var(--log-muted);
    text-align: center;
  }

  @keyframes c-log-pulse {
    50% {
      opacity: 0.3;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-log__dot {
      animation: none;
    }
  }

  /* On a phone the source goes: time, level and message fit. */
  @media (max-width: 600px) {
    .c-log__row {
      grid-template-columns: 13ch 6ch minmax(0, 1fr);
    }

    .c-log__source {
      display: none;
    }
  }
</style>
