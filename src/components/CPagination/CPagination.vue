<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale, useLocaleCode } from '../../i18n/useLocale';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CSelect from '../CSelect/CSelect.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<nav>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** The total number of rows on all pages. */
    total: number;

    /**
     * The page sizes the user can choose from ("10 / page"), shown in a
     * select at the end. When left out, there is no select, and
     * `v-model:page-size` keeps the value you set.
     */
    pageSizes?: number[];

    /**
     * The accessible name of the navigation, read by screen readers. Say
     * what is paged. When left out, the locale's text is used ("Pages" in
     * English).
     */
    ariaLabel?: string;

    /**
     * The accessible name of the previous-page arrow, read by screen readers. When left
     * out, the locale's text is used ("Previous page" in English).
     */
    previousLabel?: string;

    /**
     * The accessible name of the next-page arrow, read by screen readers. When left
     * out, the locale's text is used ("Next page" in English).
     */
    nextLabel?: string;

    /**
     * The accessible name of the gap (…) before the visible page numbers.
     * The gap opens a list of the pages it hides. When left out, the
     * locale's text is used ("Earlier pages" in English).
     */
    earlierPagesLabel?: string;

    /**
     * The accessible name of the gap (…) after the visible page numbers.
     * The gap opens a list of the pages it hides. When left out, the
     * locale's text is used ("Later pages" in English).
     */
    laterPagesLabel?: string;

    /**
     * The accessible name of the list of pages that a gap hides, read by screen readers. When left
     * out, the locale's text is used ("Go to page" in English).
     */
    hiddenPagesLabel?: string;

    /**
     * Formats a page size for the select. When left out, the locale's
     * format is used ("10 / page" in English).
     */
    pageSizeText?: (size: number) => string;

    /**
     * The accessible name of the page size select, read by screen readers. When left
     * out, the locale's text is used ("Rows per page" in English).
     */
    pageSizeSelectLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    pageSizes: undefined,
    ariaLabel: undefined,
    previousLabel: undefined,
    nextLabel: undefined,
    earlierPagesLabel: undefined,
    laterPagesLabel: undefined,
    hiddenPagesLabel: undefined,
    pageSizeText: undefined,
    pageSizeSelectLabel: undefined,
  });

  /**
   * The current page, counted from 1. If rows are removed and the page is
   * now past the last one, it moves to the last page.
   */
  const page = defineModel<number>('page', { default: 1 });

  /**
   * The number of rows on each page. When the size changes, the page
   * changes too, so that the first row the user saw stays in view.
   */
  const pageSize = defineModel<number>('pageSize', { default: 10 });

  const locale = useLocale();
  const localeCode = useLocaleCode();

  const words = computed(() => {
    const own = locale.value.pagination;

    return {
      label: props.ariaLabel ?? own.label,
      previous: props.previousLabel ?? own.previous,
      next: props.nextLabel ?? own.next,
      earlierPages: props.earlierPagesLabel ?? own.earlierPages,
      laterPages: props.laterPagesLabel ?? own.laterPages,
      hiddenPages: props.hiddenPagesLabel ?? own.hiddenPages,
      pageSizeSelect: props.pageSizeSelectLabel ?? own.pageSizeSelect,
    };
  });

  // Page numbers in the app's language; in English while it set none, as
  // before.
  const num = (value: number) => value.toLocaleString(localeCode.value ?? 'en');

  const pageCount = computed(() =>
    Math.max(1, Math.ceil(props.total / Math.max(1, pageSize.value))),
  );

  watch(
    pageCount,
    (count) => {
      if (page.value > count) {
        page.value = count;
      }
    },
    { immediate: true },
  );

  // Always seven places once there are more pages than that, so the
  // arrows never move under the pointer: the first, the last, the pages
  // around the current one, and gaps.
  const SLOTS = 7;

  type Slot = { page: number } | { gap: 'start' | 'end' };

  const slots = computed<Slot[]>(() => {
    const count = pageCount.value;
    const current = Math.min(page.value, count);
    const pages = (from: number, to: number): Slot[] =>
      Array.from({ length: to - from + 1 }, (_, step) => ({
        page: from + step,
      }));

    if (count <= SLOTS) {
      return pages(1, count);
    }

    if (current <= 4) {
      return [...pages(1, 5), { gap: 'end' }, { page: count }];
    }

    if (current >= count - 3) {
      return [{ page: 1 }, { gap: 'start' }, ...pages(count - 4, count)];
    }

    return [
      { page: 1 },
      { gap: 'start' },
      ...pages(current - 1, current + 1),
      { gap: 'end' },
      { page: count },
    ];
  });

  function go(target: number): void {
    page.value = Math.min(Math.max(1, target), pageCount.value);
  }

  // ── A gap is a menu button: resting on it or a click opens the list of
  //    the pages it hides, to pick one; it goes nowhere on its own. A click
  //    on an open list keeps it open. ──

  const HIDDEN_MAX = 100;
  const openGap = ref<'start' | 'end' | null>(null);
  const lists = ref<Record<string, HTMLElement | null>>({});

  // The pages a gap stands for: between the first page and the shown ones,
  // or between the shown ones and the last.
  function hiddenPages(gap: 'start' | 'end'): number[] {
    const shown = slots.value.flatMap((slot) =>
      'page' in slot ? [slot.page] : [],
    );
    const from = gap === 'start' ? 2 : (shown[shown.length - 2] ?? 1) + 1;
    const to = gap === 'start' ? (shown[1] ?? 2) - 1 : pageCount.value - 1;

    // The nearest hundred, next to the pages shown: thousands of buttons
    // would weigh on the page and help nobody; the arrows and the last
    // page reach the rest.
    const count = Math.min(Math.max(0, to - from + 1), HIDDEN_MAX);
    const first = gap === 'start' ? to - count + 1 : from;

    return Array.from({ length: count }, (_, i) => first + i);
  }

  function setGapOpen(gap: 'start' | 'end', open: boolean): void {
    openGap.value = open ? gap : openGap.value === gap ? null : openGap.value;
  }

  function rowsOf(gap: string): HTMLButtonElement[] {
    return Array.from(
      lists.value[gap]?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    );
  }

  // The arrow down opens the list from the keyboard, on its first page.
  async function onGapKeydown(gap: 'start' | 'end', event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }

    event.preventDefault();
    openGap.value = gap;
    await nextTick();
    requestAnimationFrame(() => {
      const rows = rowsOf(gap);

      (event.key === 'ArrowDown' ? rows[0] : rows[rows.length - 1])?.focus();
    });
  }

  // Up and down, Home and End walk the list.
  function onListKeydown(gap: string, event: KeyboardEvent): void {
    const rows = rowsOf(gap);
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    const to =
      event.key === 'ArrowDown'
        ? Math.min(at + 1, rows.length - 1)
        : event.key === 'ArrowUp'
          ? Math.max(at - 1, 0)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? rows.length - 1
              : -1;

    if (to >= 0) {
      event.preventDefault();
      rows[to]?.focus();
    }
  }

  const root = ref<HTMLElement | null>(null);

  // The focus lands on the page picked, now the current one: the numbers
  // are keyed by place, so the button pressed may show another number now
  // ("6" becomes "7"). From the gap's list, given back to the gap, the
  // focus would open the list again.
  async function pick(target: number): Promise<void> {
    openGap.value = null;
    go(target);
    await nextTick();
    root.value
      ?.querySelector<HTMLButtonElement>('[aria-current="page"]')
      ?.focus({ preventScroll: true });
  }

  const sizeOptions = computed(() =>
    (props.pageSizes ?? []).map((size) => ({
      value: size,
      label: props.pageSizeText
        ? props.pageSizeText(size)
        : locale.value.pagination.pageSize(String(size)),
    })),
  );

  function setPageSize(size: unknown): void {
    const next = Number(size);
    const firstRow = (page.value - 1) * pageSize.value;

    pageSize.value = next;
    page.value = Math.floor(firstRow / next) + 1;
  }
</script>

<template>
  <nav
    ref="root"
    class="c-pagination"
    :aria-label="words.label"
  >
    <!-- Gives the pagination the width its widest layout needs where
         nothing else gives it one: the frame, a container, is not sized by
         what is in it. In quarters, so a narrow place can still squeeze it. -->
    <span
      class="c-pagination__sizer"
      aria-hidden="true"
      ><span
        v-for="quarter in 4"
        :key="quarter"
      ></span
    ></span>
    <div class="c-pagination__frame">
      <div class="c-pagination__bar">
        <div class="c-pagination__pages">
          <button
            type="button"
            class="c-pagination__page"
            :aria-label="words.previous"
            :disabled="page <= 1"
            @click="go(page - 1)"
          >
            <CIcon name="chevron-left" />
          </button>

          <!-- Keyed by place, not by number: the current page stays in its
               place with its frame while the numbers around it change, as
               in Ant. Keyed by number, its frame left with the old page and
               came back. -->
          <template
            v-for="(slot, index) in slots"
            :key="index"
          >
            <button
              v-if="'page' in slot"
              type="button"
              class="c-pagination__page c-pagination__number"
              :aria-current="slot.page === page ? 'page' : undefined"
              @click="pick(slot.page)"
            >
              {{ num(slot.page) }}
            </button>
            <CPopover
              v-else
              :show="openGap === slot.gap"
              trigger="hover"
              placement="top"
              flip
              :show-delay="400"
              :hide-delay="200"
              :show-arrow="false"
              flush
              :aria-label="words.hiddenPages"
              @update:show="(open: boolean) => setGapOpen(slot.gap, open)"
            >
              <button
                type="button"
                class="c-pagination__page c-pagination__gap"
                :aria-label="
                  slot.gap === 'start' ? words.earlierPages : words.laterPages
                "
                aria-keyshortcuts="ArrowDown"
                @keydown="onGapKeydown(slot.gap, $event)"
              >
                <span aria-hidden="true">…</span>
              </button>

              <template #content>
                <ul
                  :ref="(el) => (lists[slot.gap] = el as HTMLElement | null)"
                  class="c-pagination__hidden"
                  @keydown="onListKeydown(slot.gap, $event)"
                >
                  <li
                    v-for="hidden in hiddenPages(slot.gap)"
                    :key="hidden"
                  >
                    <button
                      type="button"
                      class="c-pagination__hidden-page"
                      @click="pick(hidden)"
                    >
                      {{ num(hidden) }}
                    </button>
                  </li>
                </ul>
              </template>
            </CPopover>
          </template>

          <!-- Narrow, in place of the numbers: where you are, out of how many. -->
          <span
            class="c-pagination__of"
            aria-hidden="true"
            >{{ num(page) }} / {{ num(pageCount) }}</span
          >
          <!-- Read out at every change, by the arrows too; there at any
               width, unlike the narrow "7 / 24". -->
          <span
            class="c-visually-hidden"
            role="status"
            >{{ locale.pagination.pageOf(num(page), num(pageCount)) }}</span
          >

          <button
            type="button"
            class="c-pagination__page"
            :aria-label="words.next"
            :disabled="page >= pageCount"
            @click="go(page + 1)"
          >
            <CIcon name="chevron-right" />
          </button>
        </div>

        <CSelect
          v-if="pageSizes?.length"
          class="c-pagination__size"
          size="sm"
          :model-value="pageSize"
          :options="sizeOptions"
          :aria-label="words.pageSizeSelect"
          @update:model-value="setPageSize"
        />
      </div>
    </div>
  </nav>
</template>

<style scoped>
  /* Laid out by the room its place gives it, not by the window: under a
     table beside a count, in a narrow column, on a phone. Where nothing
     gives it a width (a shrink-to-fit box) it takes what its widest
     layout needs (seven places of up to three digits, and the size
     select); squeezed, it shows "7 / 24". The controls sit at its end. */
  .c-pagination {
    --_full: var(--pagination-full-w);

    flex: 0 1 auto;
    min-width: 0;
    font-family: var(--font-sans);
  }

  .c-pagination:has(.c-pagination__size) {
    --_full: var(--pagination-full-w-size);
  }

  .c-pagination__sizer {
    display: flex;
    flex-wrap: wrap;
    height: 0;
    visibility: hidden;
  }

  .c-pagination__sizer > span {
    flex: none;
    width: calc(var(--_full) / 4);
    height: 0;
  }

  .c-pagination__frame {
    container: c-pagination / inline-size;
  }

  .c-pagination__bar {
    display: flex;
    gap: var(--pagination-gap);
    align-items: center;
    justify-content: flex-end;
  }

  .c-pagination__pages {
    display: flex;
    gap: var(--space-1);
    align-items: center;
  }

  .c-pagination__page {
    --icon-size: var(--pagination-icon);
    --icon-stroke: 2;

    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-width: var(--pagination-item-size);
    height: var(--pagination-item-size);
    /* As Ant's: two digits fit the 28 px, so up to page 99 the buttons keep
       their width while the numbers change. */
    padding: 0 var(--pagination-item-px);
    margin: 0;
    font: inherit;
    font-size: var(--d-text-base);
    font-variant-numeric: tabular-nums;
    color: var(--pagination-fg);
    cursor: pointer;
    background: transparent;
    border: var(--bw-hair) solid transparent;
    border-radius: var(--pagination-radius);
    transition:
      background-color 140ms,
      color 140ms,
      border-color 140ms;
  }

  .c-pagination__page:hover:not(:disabled) {
    color: var(--pagination-fg-hover);
    background: var(--pagination-bg-hover);
    border-color: var(--pagination-border-hover, transparent);
  }

  /* Above the hover: the page you are on keeps its frame under the
     pointer, right after the click too. */
  .c-pagination__page[aria-current='page'],
  .c-pagination__page[aria-current='page']:hover:not(:disabled) {
    font-weight: var(--pagination-current-weight);
    color: var(--pagination-current-fg);
    background: var(--pagination-current-bg, transparent);
    border-color: var(--pagination-current-border);
  }

  .c-pagination__page:disabled {
    color: var(--pagination-fg-disabled);
    cursor: not-allowed;
    background: none;
  }

  .c-pagination__page:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* The gap is a page's box, as Ant's: one gap or two, the row keeps its
     width. */
  .c-pagination__gap {
    color: var(--pagination-gap-fg);
  }

  /* The pages a gap hides, a short column to scroll. */
  .c-pagination__hidden {
    display: grid;
    max-height: var(--pagination-hidden-max-h);
    padding: var(--space-1);
    margin: 0;
    overflow-y: auto;
    list-style: none;
  }

  .c-pagination__hidden-page {
    box-sizing: border-box;
    width: 100%;
    min-width: var(--pagination-hidden-min-w);
    height: var(--pagination-item-size);
    padding: 0 var(--space-3);
    font: inherit;
    font-size: var(--d-text-base);
    font-variant-numeric: tabular-nums;
    color: var(--pagination-fg);
    text-align: center;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--pagination-radius);
  }

  .c-pagination__hidden-page:hover,
  .c-pagination__hidden-page:focus-visible {
    color: var(--pagination-fg-hover);
    background: var(--pagination-bg-hover);
    outline: var(--focus-ring-width) solid transparent;
  }

  .c-pagination__hidden-page:focus-visible {
    box-shadow: var(--ring-in);
  }

  .c-pagination__size {
    width: var(--pagination-size-w);
  }

  .c-pagination__of {
    display: none;
    padding: 0 var(--space-2);
    font-size: var(--d-text-base);
    font-variant-numeric: tabular-nums;
    color: var(--pagination-fg);
    white-space: nowrap;
  }

  /* Too narrow for seven places: the arrows round "7 / 24", the size at
     the far end. The widths are --pagination-full-w-size and
     --pagination-full-w less a pixel (a query takes no variable). */
  @container c-pagination (max-width: 539px) {
    .c-pagination__bar:has(.c-pagination__size) {
      justify-content: space-between;
    }

    .c-pagination__bar:has(.c-pagination__size) .c-pagination__number,
    .c-pagination__bar:has(.c-pagination__size) .c-pagination__gap {
      display: none;
    }

    .c-pagination__bar:has(.c-pagination__size) .c-pagination__of {
      display: block;
    }
  }

  @container c-pagination (max-width: 349px) {
    .c-pagination__number,
    .c-pagination__gap {
      display: none;
    }

    .c-pagination__of {
      display: block;
    }
  }

  /* Forced colours drop the fill: the current page in the system's
     highlight. Adjusted by hand: the system would put a Canvas plate
     behind the number, which hides it on the highlight; and so the focus,
     a transparent outline the system no longer draws, is a frame in the
     highlight's text colour, inset so the highlight shows round it. */
  @media (forced-colors: active) {
    .c-pagination__page[aria-current='page'],
    .c-pagination__page[aria-current='page']:hover:not(:disabled) {
      color: HighlightText;
      background: Highlight;
      border-color: Highlight;
      forced-color-adjust: none;
    }

    .c-pagination__page[aria-current='page']:focus-visible {
      outline: var(--focus-ring-width) solid HighlightText;
      outline-offset: calc(
        -1 * (var(--focus-ring-width) + var(--focus-ring-offset))
      );
    }
  }
</style>
