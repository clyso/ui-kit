<script setup lang="ts">
  import { computed, watch } from 'vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CSelect from '../CSelect/CSelect.vue';

  interface Props {
    /** How many rows there are in all, across the pages. */
    total: number;

    /**
     * The page sizes to choose from ("10 / page"), in a select at the end.
     * Left out, there is no select and `v-model:page-size` stays as set.
     */
    pageSizes?: number[];

    /** Accessible name of the navigation: what is paged. */
    label?: string;

    /** Accessible name of the previous-page arrow. */
    previousLabel?: string;

    /** Accessible name of the next-page arrow. */
    nextLabel?: string;

    /** A page size as the select shows it. */
    pageSizeLabel?: (size: number) => string;

    /** Accessible name of the page size select. */
    pageSizeSelectLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    pageSizes: undefined,
    label: 'Pages',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    pageSizeLabel: (size: number) => `${size} / page`,
    pageSizeSelectLabel: 'Rows per page',
  });

  /**
   * The page shown, from 1. When rows go and it is past the last page, it
   * moves to the last one.
   */
  const page = defineModel<number>('page', { default: 1 });

  /**
   * How many rows a page holds. A new size keeps the first row of the page
   * in view, on whichever page it now falls.
   */
  const pageSize = defineModel<number>('pageSize', { default: 10 });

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

  const sizeOptions = computed(() =>
    (props.pageSizes ?? []).map((size) => ({
      value: size,
      label: props.pageSizeLabel(size),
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
    class="c-pagination"
    :aria-label="label"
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
            :aria-label="previousLabel"
            :disabled="page <= 1"
            @click="go(page - 1)"
          >
            <CIcon name="chevron-left" />
          </button>

          <template
            v-for="slot in slots"
            :key="'page' in slot ? slot.page : slot.gap"
          >
            <button
              v-if="'page' in slot"
              type="button"
              class="c-pagination__page c-pagination__number"
              :aria-current="slot.page === page ? 'page' : undefined"
              @click="go(slot.page)"
            >
              {{ slot.page.toLocaleString('en') }}
            </button>
            <span
              v-else
              class="c-pagination__gap"
              aria-hidden="true"
              >…</span
            >
          </template>

          <!-- Narrow, in place of the numbers: where you are, out of how many. -->
          <span class="c-pagination__of"
            ><span aria-hidden="true"
              >{{ page.toLocaleString('en') }} /
              {{ pageCount.toLocaleString('en') }}</span
            ><span class="c-pagination__sr"
              >Page {{ page.toLocaleString('en') }} of
              {{ pageCount.toLocaleString('en') }}</span
            ></span
          >

          <button
            type="button"
            class="c-pagination__page"
            :aria-label="nextLabel"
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
          :label="pageSizeSelectLabel"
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
    gap: 6px;
    align-items: center;
    justify-content: flex-end;
  }

  .c-pagination__pages {
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .c-pagination__page {
    --icon-size: 13px;
    --icon-stroke: 2;

    display: grid;
    place-items: center;
    box-sizing: border-box;
    min-width: 28px;
    height: 28px;
    padding: 0 7px;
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

  .c-pagination__page[aria-current='page'] {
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
    outline: none;
    box-shadow: var(--ring-out);
  }

  .c-pagination__gap {
    padding: 0 2px;
    color: var(--pagination-gap-fg);
  }

  .c-pagination__size {
    width: 128px;
  }

  .c-pagination__of {
    display: none;
    padding: 0 var(--space-2);
    font-size: var(--d-text-base);
    font-variant-numeric: tabular-nums;
    color: var(--pagination-fg);
    white-space: nowrap;
  }

  .c-pagination__sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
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
</style>
