<script setup lang="ts" generic="Row extends object">
  import {
    computed,
    getCurrentInstance,
    onBeforeUnmount,
    onMounted,
    ref,
    useId,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { RouteTo } from '../../types/route';
  import type { SortOrder, TableColumn, TableSort } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CCheckbox from '../CCheckbox/CCheckbox.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import LoadingVeil from '../CLoading/LoadingVeil.vue';
  import { provideBusy } from '../CLoading/busy';
  import { useDelayedShow, useHeldFocus } from '../CLoading/useLoadingOverlay';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import { leadColumn } from './leadColumn';

  const props = withDefaults(
    defineProps<{
      /** What the table shows and how; cells and headings with markup go in `#cell-<key>` and `#head-<key>`. */
      columns: TableColumn<Row>[];

      /** The rows, in the order given; a sortable column orders them when clicked. */
      data: Row[];

      /** A row's unique id: a field of the row, or a function of it. */
      rowKey: keyof Row | ((row: Row) => string | number);

      /**
       * Where a row leads. The lead column's text (the first column with a
       * heading, which the column picker never hides) is the row's link:
       * Enter, a right click, a middle or ⌘/Ctrl click open it as on any
       * link; a click anywhere on the row opens it too. Its `#cell-<key>`
       * slot holds nothing to press. A row with nowhere to go is not
       * clickable.
       */
      rowTo?: (row: Row) => RouteTo | undefined;

      /**
       * Rows are clickable and emit `row-click`: for a row that opens a
       * drawer, not a page. The lead column's text is the row's button, the
       * way in for the keyboard and a screen reader; its `#cell-<key>` slot
       * holds nothing to press.
       */
      clickable?: boolean;

      /**
       * Waiting for rows. With none yet, skeleton rows stand under the
       * header. With rows (a refresh, a new sort or filter from the
       * server), they stay in place, dimmed and out of reach, with a spinner
       * over the body (as `CLoading`: after 200 ms, held at least 300 ms);
       * the header stays live.
       */
      loading?: boolean;

      /** How many skeleton rows a first load shows. */
      skeletonRows?: number;

      /**
       * More rows wait past the last one: scrolled near the end, the table
       * emits `load-more`. Sort on the server (`manual-sort`), or a sort
       * orders only the rows read so far.
       */
      hasMore?: boolean;

      /** The next rows are on their way: skeleton rows stand under the last one. */
      loadingMore?: boolean;

      // String before Boolean, or Vue casts an empty string to `true`.
      /**
       * The rows could not be read: the table says so in its frame and
       * offers to retry (`retry`). The text is the cause, shown under the
       * title. An empty text is no error.
       */
      error?: string | boolean;

      /**
       * The rows are narrowed by a search or filters, so an empty table
       * says nothing matches, not that nothing exists.
       */
      filtered?: boolean;

      /**
       * The tallest the table gets before it scrolls on its own, its
       * header staying in place. Left out, the page scrolls.
       */
      maxHeight?: number | string;

      /**
       * Sorting is the app's: the table only reports the column and the
       * order through `v-model:sort`, for rows sorted on the server.
       */
      manualSort?: boolean;

      /** Accessible name of the table: what its rows are. */
      ariaLabel?: string;

      /**
       * A row's name for a screen reader, in its checkbox and its expand
       * button ("Select Photos"). Left out, the row's key.
       */
      rowLabel?: (row: Row) => string;

      /** A checkbox on every row and one in the header for all of them; the keys in `v-model:checked-row-keys`. */
      checkable?: boolean;

      /** Whether a row can be selected; one that cannot shows a disabled checkbox. */
      rowCheckable?: (row: Row) => boolean;

      /**
       * With an `#expanded` slot, a column of chevrons on the left opens and
       * closes rows. Off when only a control of the row's own opens it
       * (an Edit button among the actions, through `toggleExpanded`).
       */
      expandColumn?: boolean;

      /** Whether a row has anything to open; one that has not gets no chevron. */
      rowExpandable?: (row: Row) => boolean;

      /** One row open at a time: opening one closes the other. */
      single?: boolean;

      /**
       * How tall the rows are, for this table only: `compact` for a log
       * or an audit, `comfortable` for a short list read at leisure. Left
       * out, the page's density.
       */
      density?: 'compact' | 'cozy' | 'comfortable';

      /**
       * How big the empty, nothing-matching and failed results are. `auto`
       * follows the table's width: `sm` in a narrow table (a card, a drawer),
       * `md` in a wider one. `lg` for a table that is the whole page: its
       * empty and failed results get the illustrations.
       */
      resultSize?: 'auto' | 'sm' | 'md' | 'lg';

      /** The header checkbox's name for a screen reader. */
      selectAllLabel?: string;

      /** A row checkbox's name for a screen reader, from the row's name (`row-label`). */
      selectRowLabel?: (name: string) => string;

      /** A closed row's chevron, for a screen reader, from the row's name. */
      openRowLabel?: (name: string) => string;

      /** An open row's chevron, for a screen reader, from the row's name. */
      closeRowLabel?: (name: string) => string;

      /** The chevron column's heading, read by a screen reader only. */
      expandColumnLabel?: string;

      /** The title of the error state; `error`'s text goes under it. */
      errorTitle?: string;

      /** The error state's retry button. */
      retryText?: string;

      /** Read out when a refresh's spinner appears over the rows (`loading` with rows). */
      loadingLabel?: string;

      /** The title of the empty state, when no `#empty` slot is given. */
      emptyText?: string;

      /** The title shown when `filtered` hides every row, when no `#no-match` slot is given. */
      noMatchText?: string;

      /** The line under `noMatchText`. */
      noMatchDescription?: string;
    }>(),
    {
      rowTo: undefined,
      clickable: false,
      loading: false,
      loadingLabel: 'Loading',
      skeletonRows: 5,
      hasMore: false,
      loadingMore: false,
      error: false,
      filtered: false,
      maxHeight: undefined,
      manualSort: false,
      ariaLabel: undefined,
      rowLabel: undefined,
      checkable: false,
      rowCheckable: undefined,
      expandColumn: true,
      rowExpandable: undefined,
      single: false,
      density: undefined,
      resultSize: 'auto',
      selectAllLabel: 'Select all rows',
      selectRowLabel: (name: string) => `Select ${name}`,
      openRowLabel: (name: string) => `Open ${name}`,
      closeRowLabel: (name: string) => `Close ${name}`,
      expandColumnLabel: 'Open',
      errorTitle: 'Couldn’t load the rows',
      retryText: 'Retry',
      emptyText: 'Nothing here yet',
      noMatchText: 'Nothing matches the filters',
      noMatchDescription: 'Change the search or the filters to see more.',
    },
  );

  /**
   * The column it is sorted by and which way, or `null`. A click on a
   * sortable heading goes none → ascending → descending → none.
   */
  const sort = defineModel<TableSort | null>('sort', { default: null });

  /** The keys of the open rows. */
  const expanded = defineModel<(string | number)[]>('expandedRowKeys', {
    default: () => [],
  });

  /**
   * The keys of the selected rows. The header checkbox selects the rows
   * shown, never more: with a second page, "all" is the app's to offer.
   */
  const selected = defineModel<(string | number)[]>('checkedRowKeys', {
    default: () => [],
  });

  const emit = defineEmits<{
    /** A clickable row was clicked, not on a control inside it. */
    'row-click': [row: Row, event: MouseEvent | KeyboardEvent];
    /** The retry in the error state was pressed. */
    retry: [];
    /** The end of the rows is near and `has-more` is on: read the next ones. */
    'load-more': [];
  }>();

  defineSlots<
    {
      /**
       * Shown when there are no rows and nothing narrows them: what is
       * missing and how to add the first one. `size` is the result's size
       * the table would use (`result-size`), for a `CResult` of your own.
       */
      empty?: (props: { size: 'sm' | 'md' | 'lg' }) => unknown;
      /** Shown when `filtered` hides every row: repeat the filters, offer to clear them. */
      'no-match'?: (props: { size: 'sm' | 'md' | 'lg' }) => unknown;
      /** What a row opens to, under it, as wide as the table's frame. */
      expanded?: (props: { row: Row; collapse: () => void }) => unknown;
      /** Shown on `error`: what failed and why. */
      error?: (props: {
        message: string | undefined;
        retry: () => void;
        size: 'sm' | 'md' | 'lg';
      }) => unknown;
    } & {
      /**
       * A cell of the column with this key. In a column of a row's field,
       * `value` is that field's value, typed as the field (a numeric
       * `size` gives `#cell-size` a number); a column of the app's own (the
       * actions) gets `unknown`. `toggleExpanded` opens the row from a
       * control in it: an Edit button among the actions.
       */
      [name: `cell-${string}`]: (props: {
        row: Row;
        value: unknown;
        index: number;
        expanded: boolean;
        toggleExpanded: () => void;
        selected: boolean;
      }) => unknown;
    } & {
      // A column that shows a field of the row: its value typed by it.
      [Field in Extract<keyof Row, string> as `cell-${Field}`]?: (props: {
        row: Row;
        value: Row[Field];
        index: number;
        expanded: boolean;
        toggleExpanded: () => void;
        selected: boolean;
      }) => unknown;
    } & {
      /** The heading of the column with this key. */
      [name: `head-${string}`]: (props: {
        column: TableColumn<Row>;
      }) => unknown;
    }
  >();

  const slots = useSlots();
  const instance = getCurrentInstance();
  const tableId = useId();

  const shownColumns = computed(() =>
    props.columns.filter((column) => !column.hidden),
  );

  // The column whose text is a clickable row's link or button.
  const leadKey = computed(
    () =>
      (
        leadColumn(shownColumns.value) ??
        shownColumns.value.find((column) => column.type !== 'actions')
      )?.key,
  );

  // ── Open rows ──

  // Slots are not reactive: asked on every render.
  const hasExpanded = (): boolean => !!slots.expanded;
  const showExpandColumn = (): boolean => hasExpanded() && props.expandColumn;

  function nameOf(row: Row): string {
    return props.rowLabel?.(row) ?? String(keyOf(row));
  }

  function isExpandable(row: Row): boolean {
    return hasExpanded() && (props.rowExpandable?.(row) ?? true);
  }

  function isExpanded(row: Row): boolean {
    return expanded.value.includes(keyOf(row));
  }

  function toggleExpanded(row: Row): void {
    const key = keyOf(row);

    if (isExpanded(row)) {
      expanded.value = expanded.value.filter((each) => each !== key);
    } else if (isExpandable(row)) {
      expanded.value = props.single ? [key] : [...expanded.value, key];
    }
  }

  // What the body shows; the selection reads it too.
  const state = computed<'rows' | 'loading' | 'error' | 'no-match' | 'empty'>(
    () => {
      if (props.error !== false && props.error !== '') {
        return 'error';
      }

      if (props.data.length > 0) {
        return 'rows';
      }

      if (props.loading) {
        return 'loading';
      }

      return props.filtered ? 'no-match' : 'empty';
    },
  );

  // ── Selection ──

  function isSelectable(row: Row): boolean {
    return props.checkable && (props.rowCheckable?.(row) ?? true);
  }

  function isSelected(row: Row): boolean {
    return selected.value.includes(keyOf(row));
  }

  function setSelected(row: Row, on: boolean): void {
    const key = keyOf(row);
    const rest = selected.value.filter((each) => each !== key);

    selected.value = on ? [...rest, key] : rest;
  }

  // Only rows on show: an error hides them, and the header box with them.
  const selectableRows = computed(() =>
    state.value === 'rows' ? props.data.filter(isSelectable) : [],
  );

  const allSelected = computed(
    () =>
      selectableRows.value.length > 0 &&
      selectableRows.value.every((row) => isSelected(row)),
  );

  const someSelected = computed(
    () =>
      !allSelected.value && selectableRows.value.some((row) => isSelected(row)),
  );

  function setAllSelected(on: boolean): void {
    const shown = new Set(selectableRows.value.map(keyOf));
    const rest = selected.value.filter((key) => !shown.has(key));

    selected.value = on ? [...rest, ...shown] : rest;
  }

  // The checkbox and the chevron columns come first; a sticky column
  // after them is pinned past their width.
  const LEAD_WIDTH = 40;

  const leadWidth = (): number =>
    (props.checkable ? LEAD_WIDTH : 0) + (showExpandColumn() ? LEAD_WIDTH : 0);

  const hasStickyStart = computed(() =>
    shownColumns.value.some((column) => column.sticky === 'start'),
  );

  const columnCount = (): number =>
    shownColumns.value.length +
    (props.checkable ? 1 : 0) +
    (showExpandColumn() ? 1 : 0);

  // Pinned columns of one side would stack on one spot.
  watch(
    shownColumns,
    (columns) =>
      (['start', 'end'] as const)
        .filter(
          (side) =>
            columns.filter((column) => column.sticky === side).length > 1,
        )
        .forEach((side) =>
          warn(`CDataTable: only one column can be sticky at the ${side}.`),
        ),
    { immediate: true },
  );

  // A slot named for a column that does not exist is a typo the template
  // compiler cannot catch.
  watch(
    () => [props.columns, Object.keys(slots)] as const,
    ([columns, names]) => {
      const keys = new Set(columns.map((column) => column.key));

      names
        .filter((name) => /^(cell|head)-/.test(name))
        .filter((name) => !keys.has(name.replace(/^(cell|head)-/, '')))
        .forEach((name) =>
          warn(`CDataTable: slot "#${name}" has no column with that key.`),
        );
    },
    { immediate: true },
  );

  // A key may hold spaces, which an id list in aria-controls splits on.
  function detailIdOf(row: Row): string {
    return `${tableId}-${encodeURIComponent(String(keyOf(row)))}`;
  }

  function keyOf(row: Row): string | number {
    return typeof props.rowKey === 'function'
      ? props.rowKey(row)
      : (row[props.rowKey] as string | number);
  }

  function valueOf(row: Row, key: string): unknown {
    return (row as Record<string, unknown>)[key];
  }

  function textOf(row: Row, column: TableColumn<Row>): string {
    const value = valueOf(row, column.key);

    if (column.format) {
      return column.format(value, row);
    }

    return value === undefined || value === null ? '' : String(value);
  }

  function length(value: number | string | undefined): string | undefined {
    return typeof value === 'number' ? `${value}px` : value;
  }

  // ── Sorting ──

  const collator = new Intl.Collator(undefined, { numeric: true });

  // A date sorts by its time, not by its text ("Mon Jan 05…").
  const plain = (value: unknown): unknown =>
    value instanceof Date ? value.getTime() : value;

  const isEmpty = (value: unknown): boolean =>
    value === undefined ||
    value === null ||
    value === '' ||
    Number.isNaN(plain(value));

  function compareValues(x: unknown, y: unknown): number {
    const a = plain(x);
    const b = plain(y);

    if (typeof a === 'number' && typeof b === 'number') {
      return a - b;
    }

    return collator.compare(String(x), String(y));
  }

  const sortedRows = computed(() => {
    const current = sort.value;
    const column = current
      ? props.columns.find((each) => each.key === current.key)
      : undefined;

    if (!current || !column?.sortable || props.manualSort) {
      return props.data;
    }

    const direction = current.order === 'asc' ? 1 : -1;
    const { sortable } = column;

    if (typeof sortable === 'function') {
      return [...props.data].sort((a, b) => sortable(a, b) * direction);
    }

    // Empty values go last whichever way the column is sorted.
    return [...props.data].sort((a, b) => {
      const x = valueOf(a, column.key);
      const y = valueOf(b, column.key);

      if (isEmpty(x) || isEmpty(y)) {
        return Number(isEmpty(x)) - Number(isEmpty(y));
      }

      return compareValues(x, y) * direction;
    });
  });

  function orderOf(column: TableColumn<Row>): SortOrder | undefined {
    return sort.value?.key === column.key ? sort.value.order : undefined;
  }

  function toggleSort(column: TableColumn<Row>): void {
    const order = orderOf(column);

    sort.value =
      order === undefined
        ? { key: column.key, order: 'asc' }
        : order === 'asc'
          ? { key: column.key, order: 'desc' }
          : null;
  }

  function ariaSort(column: TableColumn<Row>) {
    const order = orderOf(column);

    if (!column.sortable) {
      return undefined;
    }

    return order === 'asc'
      ? 'ascending'
      : order === 'desc'
        ? 'descending'
        : 'none';
  }

  // ── Rows that open something ──

  // The app's router if it has one; the kit does not depend on vue-router.
  const router = computed(
    () =>
      instance?.appContext.config.globalProperties.$router as
        | {
            push: (to: RouteTo) => unknown;
            resolve: (to: RouteTo) => { href: string };
          }
        | undefined,
  );

  function isClickable(row: Row): boolean {
    return props.clickable || props.rowTo?.(row) !== undefined;
  }

  // A control inside the row keeps its click; so does the actions cell
  // around its buttons, and a text selection made with the mouse.
  const CONTROL =
    'a, button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="switch"], [role="menuitem"], [contenteditable=""], [contenteditable="true"]';

  function isOwnClick(event: Event): boolean {
    const target = event.target as Element;
    const row = event.currentTarget as Element;
    const control = target.closest(CONTROL);

    if (control && row.contains(control)) {
      return false;
    }

    if (target.closest('[data-dead-zone]')) {
      return false;
    }

    // A drag that selected text in the row is not a click.
    const selection = window.getSelection();

    return !(
      selection?.toString() &&
      selection.anchorNode &&
      row.contains(selection.anchorNode)
    );
  }

  function hrefOf(to: RouteTo): string {
    return router.value
      ? router.value.resolve(to).href
      : typeof to === 'string'
        ? to
        : '';
  }

  function open(row: Row, event: MouseEvent | KeyboardEvent): void {
    const to = props.rowTo?.(row);

    if (to === undefined) {
      emit('row-click', row, event);

      return;
    }

    const inNewTab =
      ('button' in event && event.button === 1) ||
      event.metaKey ||
      event.ctrlKey;

    if (inNewTab) {
      const href = hrefOf(to);

      if (href) {
        window.open(href, '_blank', 'noopener');
      }
    } else if (router.value) {
      void router.value.push(to);
    } else if (typeof to === 'string') {
      window.location.assign(to);
    }
  }

  function onRowClick(row: Row, event: MouseEvent): void {
    if (isClickable(row) && isOwnClick(event)) {
      open(row, event);
    }
  }

  // The middle button opens in a new tab, as on a link.
  function onRowAuxClick(row: Row, event: MouseEvent): void {
    if (
      event.button === 1 &&
      props.rowTo &&
      isClickable(row) &&
      isOwnClick(event)
    ) {
      event.preventDefault();
      open(row, event);
    }
  }

  // The row's link or button, in the lead column: what the keyboard and a
  // screen reader reach. A link keeps the browser's own ways to open it in
  // a new tab; a plain click goes through the router.
  function leadAttrs(row: Row): Record<string, string> {
    const to = props.rowTo?.(row);

    return to === undefined ? { type: 'button' } : { href: hrefOf(to) };
  }

  function onLeadClick(row: Row, event: MouseEvent): void {
    const plainClick =
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;

    if (props.rowTo?.(row) === undefined) {
      open(row, event);
    } else if (plainClick) {
      event.preventDefault();
      open(row, event);
    }
  }

  // ── States ──

  const errorMessage = computed(() =>
    typeof props.error === 'string' && props.error !== ''
      ? props.error
      : undefined,
  );

  function retry(): void {
    emit('retry');
  }

  // ── Refreshing ──

  // Rows that are there stay while new ones come, dimmed and out of reach
  // under a spinner, as in CLoading; the header stays live.
  const LOADING_DELAY = 200;

  const root = ref<HTMLElement | null>(null);
  const body = ref<HTMLElement | null>(null);
  const headHeight = ref(0);

  const refreshing = useDelayedShow(
    () => props.loading && state.value === 'rows',
    () => LOADING_DELAY,
  );

  useHeldFocus(refreshing, body, root);

  // A menu opened from a row closes as the rows turn inert; one from the
  // header stays. Inside a busy CLoading, the table draws no spinner.
  const outerBusy = provideBusy(refreshing, body);
  const refreshDrawn = computed(
    () => refreshing.value && !outerBusy?.busy.value,
  );

  // ── Sideways scroll ──

  const scroller = ref<HTMLElement | null>(null);
  const moreStart = ref(false);
  const moreEnd = ref(false);
  // Rows or columns past the box's edge: the keyboard scrolls it once it
  // has the focus, which a table of text alone would never give it.
  const overflows = ref(false);
  // The visible width, so a result in an empty table stays in view while
  // its columns are wider than the frame.
  const viewWidth = ref(0);
  // The visible height, scrollbar left out, for the refresh's box.
  const viewHeight = ref(0);

  // The scroller's visible box less the header; until measured, the frame.
  const busyBox = computed(() =>
    viewWidth.value > 0
      ? {
          top: `${headHeight.value}px`,
          width: `${viewWidth.value}px`,
          height: `${Math.max(0, viewHeight.value - headHeight.value)}px`,
        }
      : { top: `${headHeight.value}px`, right: '0', bottom: '0' },
  );

  // A result as big as the room the table gives it.
  const NARROW = 480;
  const shownResultSize = computed(() =>
    props.resultSize === 'auto'
      ? viewWidth.value > 0 && viewWidth.value < NARROW
        ? 'sm'
        : 'md'
      : props.resultSize,
  );
  const resultButtonSize = computed(() =>
    shownResultSize.value === 'sm' ? 'sm' : 'md',
  );

  function measureScroll(): void {
    const box = scroller.value;

    if (!box) {
      return;
    }

    headHeight.value = box.querySelector('thead')?.offsetHeight ?? 0;
    moreStart.value = box.scrollLeft > 1;
    moreEnd.value = box.scrollLeft + box.clientWidth < box.scrollWidth - 1;
    viewWidth.value = box.clientWidth;
    viewHeight.value = box.clientHeight;
    overflows.value =
      box.scrollHeight > box.clientHeight + 1 ||
      box.scrollWidth > box.clientWidth + 1;
  }

  let resizeObserver: ResizeObserver | undefined;

  onMounted(() => {
    measureScroll();

    if (typeof ResizeObserver !== 'undefined' && scroller.value) {
      resizeObserver = new ResizeObserver(measureScroll);
      resizeObserver.observe(scroller.value);
      resizeObserver.observe(scroller.value.firstElementChild as Element);
    }
  });

  onBeforeUnmount(() => resizeObserver?.disconnect());

  // ── More rows ──

  // A skeleton under the header on a first load, under the last row while
  // the next ones come.
  const MORE_SKELETON_ROWS = 3;

  const skeletonCount = computed(() =>
    state.value === 'loading'
      ? props.skeletonRows
      : state.value === 'rows' && props.loadingMore
        ? MORE_SKELETON_ROWS
        : 0,
  );

  const sentinel = ref<HTMLElement | null>(null);

  const wantsMore = computed(
    () =>
      state.value === 'rows' &&
      props.hasMore &&
      !props.loadingMore &&
      !props.loading,
  );

  let moreObserver: IntersectionObserver | undefined;

  function onSentinel(entries: IntersectionObserverEntry[]): void {
    if (entries.some((entry) => entry.isIntersecting) && wantsMore.value) {
      emit('load-more');
    }
  }

  // Observed anew each time it is wanted: a fresh observer reports at once,
  // so a page of rows too short to scroll still asks for the next one.
  function observeSentinel(): void {
    moreObserver?.disconnect();
    moreObserver = undefined;

    if (
      !sentinel.value ||
      !wantsMore.value ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    moreObserver = new IntersectionObserver(onSentinel, {
      // Its own scroll when it has a height; the page's otherwise.
      root: props.maxHeight === undefined ? null : scroller.value,
      rootMargin: '0px 0px 240px 0px',
    });
    moreObserver.observe(sentinel.value);
  }

  watch(
    [sentinel, wantsMore, () => props.maxHeight, () => props.data.length],
    observeSentinel,
    {
      flush: 'post',
    },
  );

  onBeforeUnmount(() => moreObserver?.disconnect());

  const minTableWidth = computed(() => {
    const widths = shownColumns.value.map(
      (column) => length(column.minWidth ?? column.width) ?? '6rem',
    );

    return `calc(${widths.join(' + ')})`;
  });
</script>

<template>
  <div
    ref="root"
    class="c-data-table"
    :data-density="density"
    :class="{
      'c-data-table--more-start': moreStart,
      'c-data-table--more-end': moreEnd,
      'c-data-table--scrolls': maxHeight !== undefined,
    }"
  >
    <div
      ref="scroller"
      class="c-data-table__scroll"
      :style="{ maxHeight: length(maxHeight) }"
      :tabindex="overflows ? 0 : undefined"
      :role="overflows ? 'region' : undefined"
      :aria-label="overflows ? ariaLabel : undefined"
      @scroll.passive="measureScroll"
    >
      <table
        class="c-data-table__table"
        :style="{ minWidth: minTableWidth, '--_lead': `${leadWidth()}px` }"
        :aria-label="ariaLabel"
        :aria-busy="loading || loadingMore || undefined"
      >
        <thead>
          <tr>
            <th
              v-if="checkable"
              scope="col"
              class="c-data-table__head c-data-table__lead c-data-table__lead--select"
              :class="{ 'c-data-table__lead--sticky': hasStickyStart }"
            >
              <CCheckbox
                :model-value="allSelected"
                :indeterminate="someSelected"
                :disabled="selectableRows.length === 0"
                :aria-label="selectAllLabel"
                @update:model-value="setAllSelected"
              />
            </th>
            <th
              v-if="showExpandColumn()"
              scope="col"
              class="c-data-table__head c-data-table__lead c-data-table__lead--expand"
              :class="{
                'c-data-table__lead--sticky': hasStickyStart,
                'c-data-table__lead--second': checkable,
              }"
            >
              <span class="c-data-table__hidden">{{ expandColumnLabel }}</span>
            </th>
            <th
              v-for="column in shownColumns"
              :key="column.key"
              scope="col"
              class="c-data-table__head"
              :class="[
                `c-data-table__cell--${column.align ?? (column.type === 'actions' ? 'right' : 'left')}`,
                column.type && `c-data-table__cell--${column.type}`,
                column.sticky && `c-data-table__cell--sticky-${column.sticky}`,
                { 'c-data-table__head--sorted': orderOf(column) },
              ]"
              :style="{
                width: length(column.width),
                minWidth: length(column.minWidth),
              }"
              :aria-sort="ariaSort(column)"
            >
              <!-- The heading is not inside the button, so what it holds can
                   be pressed itself (a help tip); the button covers it, so a
                   click anywhere on it sorts. -->
              <span
                v-if="column.sortable"
                class="c-data-table__sort"
              >
                <span
                  :id="`${tableId}-head-${column.key}`"
                  class="c-data-table__sort-label"
                  ><slot
                    :name="`head-${column.key}`"
                    :column="column"
                    >{{ column.label }}</slot
                  ></span
                >
                <!-- Named by the column's label: a help tip in the heading
                     would add its own name to the heading's text. -->
                <CIcon
                  class="c-data-table__sort-icon"
                  :class="{
                    'c-data-table__sort-icon--desc': orderOf(column) === 'desc',
                  }"
                  name="chevron-up"
                />
                <button
                  type="button"
                  class="c-data-table__sort-button"
                  :aria-label="column.label || undefined"
                  :aria-labelledby="
                    column.label ? undefined : `${tableId}-head-${column.key}`
                  "
                  @click="toggleSort(column)"
                ></button>
              </span>
              <slot
                v-else
                :name="`head-${column.key}`"
                :column="column"
                >{{ column.label }}</slot
              >
            </th>
          </tr>
        </thead>

        <tbody
          v-if="state === 'rows'"
          ref="body"
          class="c-data-table__body"
          :class="{ 'c-data-table__body--busy': refreshing }"
          :inert="refreshing || undefined"
        >
          <template
            v-for="(row, index) in sortedRows"
            :key="keyOf(row)"
          >
            <tr
              class="c-data-table__row"
              :class="{
                'c-data-table__row--clickable': isClickable(row),
                'c-data-table__row--selected': isSelected(row),
                'c-data-table__row--open': isExpanded(row),
              }"
              @click="onRowClick(row, $event)"
              @auxclick="onRowAuxClick(row, $event)"
            >
              <td
                v-if="checkable"
                class="c-data-table__cell c-data-table__lead c-data-table__lead--select"
                :class="{ 'c-data-table__lead--sticky': hasStickyStart }"
                data-dead-zone
              >
                <CCheckbox
                  :model-value="isSelected(row)"
                  :disabled="!isSelectable(row)"
                  :aria-label="selectRowLabel(nameOf(row))"
                  @update:model-value="setSelected(row, $event)"
                />
              </td>
              <td
                v-if="showExpandColumn()"
                class="c-data-table__cell c-data-table__lead c-data-table__lead--expand"
                :class="{
                  'c-data-table__lead--sticky': hasStickyStart,
                  'c-data-table__lead--second': checkable,
                }"
                data-dead-zone
              >
                <CButton
                  v-if="isExpandable(row)"
                  class="c-data-table__expand"
                  variant="ghost"
                  size="xs"
                  icon="chevron-right"
                  :label="
                    isExpanded(row)
                      ? closeRowLabel(nameOf(row))
                      : openRowLabel(nameOf(row))
                  "
                  :aria-expanded="isExpanded(row)"
                  :aria-controls="detailIdOf(row)"
                  @click="toggleExpanded(row)"
                />
              </td>
              <td
                v-for="column in shownColumns"
                :key="column.key"
                class="c-data-table__cell"
                :class="[
                  `c-data-table__cell--${column.align ?? (column.type === 'actions' ? 'right' : 'left')}`,
                  column.type && `c-data-table__cell--${column.type}`,
                  column.sticky &&
                    `c-data-table__cell--sticky-${column.sticky}`,
                ]"
                :data-dead-zone="column.type === 'actions' || undefined"
              >
                <div
                  v-if="column.type === 'actions'"
                  class="c-data-table__actions"
                >
                  <slot
                    :name="`cell-${column.key}`"
                    :row="row"
                    :value="valueOf(row, column.key)"
                    :index="index"
                    :expanded="isExpanded(row)"
                    :toggle-expanded="() => toggleExpanded(row)"
                    :selected="isSelected(row)"
                  ></slot>
                </div>
                <component
                  :is="rowTo?.(row) === undefined ? 'button' : 'a'"
                  v-else-if="column.key === leadKey && isClickable(row)"
                  v-bind="leadAttrs(row)"
                  class="c-data-table__row-action"
                  @click="onLeadClick(row, $event)"
                >
                  <slot
                    :name="`cell-${column.key}`"
                    :row="row"
                    :value="valueOf(row, column.key)"
                    :index="index"
                    :expanded="isExpanded(row)"
                    :toggle-expanded="() => toggleExpanded(row)"
                    :selected="isSelected(row)"
                    >{{ textOf(row, column) }}</slot
                  >
                </component>
                <slot
                  v-else
                  :name="`cell-${column.key}`"
                  :row="row"
                  :value="valueOf(row, column.key)"
                  :index="index"
                  :expanded="isExpanded(row)"
                  :toggle-expanded="() => toggleExpanded(row)"
                  :selected="isSelected(row)"
                  >{{ textOf(row, column) }}</slot
                >
              </td>
            </tr>
            <tr
              v-if="isExpandable(row)"
              class="c-data-table__detail"
              :class="{ 'c-data-table__detail--open': isExpanded(row) }"
            >
              <td
                :id="detailIdOf(row)"
                class="c-data-table__detail-cell"
                :colspan="columnCount()"
              >
                <CCollapseTransition :show="isExpanded(row)">
                  <div
                    class="c-data-table__detail-in"
                    :style="{ width: viewWidth ? `${viewWidth}px` : undefined }"
                  >
                    <slot
                      name="expanded"
                      :row="row"
                      :collapse="() => toggleExpanded(row)"
                    ></slot>
                  </div>
                </CCollapseTransition>
              </td>
            </tr>
          </template>
        </tbody>

        <tbody
          v-if="skeletonCount"
          aria-hidden="true"
        >
          <tr
            v-for="index in skeletonCount"
            :key="index"
            class="c-data-table__row"
          >
            <td
              v-if="checkable"
              class="c-data-table__cell c-data-table__lead"
              :class="{ 'c-data-table__lead--sticky': hasStickyStart }"
            ></td>
            <td
              v-if="showExpandColumn()"
              class="c-data-table__cell c-data-table__lead"
              :class="{
                'c-data-table__lead--sticky': hasStickyStart,
                'c-data-table__lead--second': checkable,
              }"
            ></td>
            <td
              v-for="column in shownColumns"
              :key="column.key"
              class="c-data-table__cell"
              :class="[
                `c-data-table__cell--${column.align ?? (column.type === 'actions' ? 'right' : 'left')}`,
                column.sticky && `c-data-table__cell--sticky-${column.sticky}`,
              ]"
            >
              <CSkeleton
                type="text"
                :width="
                  column.type === 'actions'
                    ? '3.5rem'
                    : `${50 + ((index * 17 + column.key.length * 7) % 40)}%`
                "
              />
            </td>
          </tr>
        </tbody>

        <tbody v-if="state !== 'rows' && state !== 'loading'">
          <tr>
            <td
              class="c-data-table__state"
              :colspan="columnCount()"
            >
              <!-- The result stays in view while the columns scroll sideways. -->
              <div
                class="c-data-table__state-in"
                :style="{ width: viewWidth ? `${viewWidth}px` : undefined }"
              >
                <template v-if="state === 'error'">
                  <slot
                    name="error"
                    :message="errorMessage"
                    :retry="retry"
                    :size="shownResultSize"
                  >
                    <CResult
                      :size="shownResultSize"
                      color="error"
                      :illustration="
                        shownResultSize === 'lg' ? 'error' : undefined
                      "
                      :title="errorTitle"
                      :description="errorMessage"
                    >
                      <template #actions>
                        <CButton
                          :size="resultButtonSize"
                          icon="refresh"
                          @click="retry"
                          >{{ retryText }}</CButton
                        >
                      </template>
                    </CResult>
                  </slot>
                </template>
                <template v-else-if="state === 'no-match'">
                  <slot
                    name="no-match"
                    :size="shownResultSize"
                  >
                    <CResult
                      :size="shownResultSize"
                      icon="filter"
                      :title="noMatchText"
                      :description="noMatchDescription"
                    />
                  </slot>
                </template>
                <template v-else>
                  <slot
                    name="empty"
                    :size="shownResultSize"
                  >
                    <CResult
                      :size="shownResultSize"
                      :illustration="
                        shownResultSize === 'lg' ? 'empty' : undefined
                      "
                      :title="emptyText"
                    />
                  </slot>
                </template>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div
        v-if="wantsMore"
        ref="sentinel"
        class="c-data-table__sentinel"
        aria-hidden="true"
      ></div>
    </div>
    <!-- Over the rows only: under the header, clear of the scrollbars. -->
    <div
      class="c-data-table__busy"
      :style="busyBox"
    >
      <LoadingVeil
        :shown="refreshDrawn"
        :announce="loadingLabel"
      />
    </div>
  </div>
</template>

<style scoped>
  /* The frame holds the header, the rows and every state, so the header
     never moves. Density comes from the page, or from `data-density` on
     the table itself. */
  .c-data-table {
    position: relative;
    min-width: 0;
    /* Clip, not hidden: a hidden overflow is a scroll box, and the refresh
       spinner, sticky to the window, would stick to the frame instead. */
    overflow: clip;
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--table-fg);
    background: var(--table-bg);
    border: var(--table-frame);
    border-radius: var(--table-radius);
  }

  .c-data-table__scroll {
    overflow: auto;
    overscroll-behavior-x: contain;
  }

  .c-data-table__scroll:focus-visible {
    /* Transparent: forced colours draw it, as they drop the shadow. */
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: var(--ring-in);
  }

  .c-data-table__body {
    transition:
      opacity var(--loading-fade) var(--ease-precise),
      filter var(--loading-fade) var(--ease-precise);
  }

  .c-data-table__body--busy {
    opacity: var(--loading-dim);
    filter: blur(var(--loading-blur));
    user-select: none;
  }

  /* Never a target: the rows are inert, and a wheel or a swipe over them
     still scrolls the table. */
  .c-data-table__busy {
    position: absolute;
    left: 0;
    z-index: 5;
    pointer-events: none;
  }

  /* It holds the focus while a refresh makes the rows inert: not a control,
     so no ring around the whole table. */
  .c-data-table:focus {
    outline: none;
  }

  .c-data-table__table {
    width: 100%;
    border-spacing: 0;
    border-collapse: separate;
  }

  /* The header a little darker than the rows, as if pressed in: lighter,
     it read as one more row of data. */
  .c-data-table__head {
    padding: var(--d-cell-py) var(--d-cell-px);
    font-size: var(--d-text-meta);
    font-weight: 700;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    white-space: nowrap;
    vertical-align: bottom;
    color: var(--table-head-fg);
    background: var(--table-head-bg);
    border-bottom: var(--bw-hair) solid var(--table-head-line);
  }

  /* The sort button's frame: a heading cell that does not stick. No
     weight, so a sticky header or column keeps its own position. */
  :where(.c-data-table__head:has(> .c-data-table__sort)) {
    position: relative;
  }

  .c-data-table--scrolls .c-data-table__head {
    position: sticky;
    top: 0;
    z-index: 3;
    background: var(--table-head-solid-bg);
  }

  .c-data-table__head--sorted {
    color: var(--table-sorted-fg);
  }

  /* The whole heading is the button: a control that shows up on hover
     can't be found, so the arrow is always drawn, dim at rest. */
  .c-data-table__sort {
    --icon-size: 11px;
    --icon-stroke: 2;

    display: flex;
    gap: 5px;
    align-items: center;
    width: 100%;
    cursor: pointer;
    border-radius: var(--radius-sm);
  }

  /* The button covers the whole heading cell, its padding too: a press
     anywhere on it sorts, and the target is the cell's size. */
  .c-data-table__sort-button {
    position: absolute;
    inset: 0;
    padding: 0;
    margin: 0;
    cursor: pointer;
    background: none;
    border: none;
    outline: none;
  }

  /* What the heading holds that is pressed on its own sits over it. */
  .c-data-table__sort-label
    :where(a, button, input, select, textarea, [tabindex]) {
    position: relative;
    z-index: 1;
  }

  .c-data-table__cell--right .c-data-table__sort {
    justify-content: flex-end;
  }

  .c-data-table__cell--center .c-data-table__sort {
    justify-content: center;
  }

  /* Transparent: forced colours draw it, as they drop the shadow. */
  .c-data-table__sort:has(.c-data-table__sort-button:focus-visible) {
    outline: 2px solid transparent;
    box-shadow: var(--ring-out);
  }

  .c-data-table__sort-icon {
    flex: none;
    opacity: 0.4;
    transition:
      opacity 120ms,
      transform 120ms var(--ease-precise);
  }

  .c-data-table__sort:hover .c-data-table__sort-icon {
    opacity: 0.8;
  }

  .c-data-table__head--sorted .c-data-table__sort-icon {
    opacity: 1;
  }

  .c-data-table__sort-icon--desc {
    transform: rotate(180deg);
  }

  .c-data-table__cell {
    /* Bold in a cell, a `b` or the kit's CText, in the table's colour. */
    --text-strong-fg: var(--table-strong-fg);

    padding: var(--d-cell-py) var(--d-cell-px);
    vertical-align: middle;
    border-top: var(--bw-hair) solid var(--table-line);
  }

  tbody:first-of-type > .c-data-table__row:first-child > .c-data-table__cell {
    border-top: 0;
  }

  .c-data-table__cell :deep(b),
  .c-data-table__cell :deep(strong) {
    color: var(--table-strong-fg);
  }

  .c-data-table__cell--left {
    text-align: left;
  }

  .c-data-table__cell--right {
    text-align: right;
  }

  .c-data-table__cell--center {
    text-align: center;
  }

  /* Numbers and ids in the code font: sans digits are not one width, so
     a column of them does not line up. Ids grey, so the names and the
     numbers, which are what people look for, stand out. */
  .c-data-table__cell.c-data-table__cell--number,
  .c-data-table__cell.c-data-table__cell--id {
    font-family: var(--font-mono);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .c-data-table__cell.c-data-table__cell--number {
    color: var(--table-number-fg);
  }

  .c-data-table__cell.c-data-table__cell--id {
    color: var(--table-id-fg);
  }

  .c-data-table__cell--actions {
    width: 1%;
    white-space: nowrap;
    cursor: default;
  }

  .c-data-table__actions {
    display: inline-flex;
    gap: 2px;
    align-items: center;
    vertical-align: middle;
  }

  /* Only a row that opens something lights up. */
  .c-data-table__row--clickable {
    cursor: pointer;
  }

  .c-data-table__row--clickable:hover > .c-data-table__cell {
    background: var(--table-row-hover);
  }

  /* The row's link or button reads as the cell's text; its focus rings
     the whole row. */
  .c-data-table__row-action {
    padding: 0;
    margin: 0;
    font: inherit;
    color: inherit;
    text-align: inherit;
    text-decoration: none;
    cursor: inherit;
    background: none;
    border: 0;
    outline: none;
  }

  /* One ring round the row: each cell draws its top and bottom edge, the
     first and the last cell the ends, so no edge runs between cells. */
  .c-data-table__row--clickable:has(.c-data-table__row-action:focus-visible)
    > .c-data-table__cell {
    --_ring-w: var(--focus-ring-width);
    --_ring-c: var(--focus-ring-color);
    --_ring-y:
      inset 0 var(--_ring-w) var(--_ring-c),
      inset 0 calc(-1 * var(--_ring-w)) var(--_ring-c);

    box-shadow: var(--_ring-y);
  }

  .c-data-table__row--clickable:has(.c-data-table__row-action:focus-visible)
    > .c-data-table__cell:first-child {
    box-shadow:
      var(--_ring-y),
      inset var(--_ring-w) 0 var(--_ring-c);
  }

  .c-data-table__row--clickable:has(.c-data-table__row-action:focus-visible)
    > .c-data-table__cell:last-child {
    box-shadow:
      var(--_ring-y),
      inset calc(-1 * var(--_ring-w)) 0 var(--_ring-c);
  }

  /* Forced colours drop the shadow: the row keeps a ring of its own. */
  @media (forced-colors: active) {
    .c-data-table__row--clickable:has(.c-data-table__row-action:focus-visible) {
      outline: var(--focus-ring-width) solid Highlight;
      outline-offset: calc(-1 * var(--focus-ring-width));
    }
  }

  .c-data-table__row--clickable > .c-data-table__cell--actions:hover {
    cursor: default;
  }

  /* Sticky columns carry their own ground: a transparent one would show
     the cells sliding under it. The seam shows only while something is
     under it. */
  .c-data-table__cell--sticky-start,
  .c-data-table__cell--sticky-end {
    position: sticky;
    z-index: 2;
    background: var(--table-bg);
  }

  .c-data-table__head.c-data-table__cell--sticky-start,
  .c-data-table__head.c-data-table__cell--sticky-end {
    z-index: 4;
    background: var(--table-head-solid-bg);
  }

  .c-data-table__cell--sticky-start {
    left: var(--_lead, 0);
  }

  /* The checkbox and chevron columns: narrow, and pinned with a sticky
     name column so the name does not slide over them. */
  .c-data-table__lead {
    box-sizing: border-box;
    width: 40px;
    min-width: 40px;
    padding-right: 0;
    text-align: left;
  }

  .c-data-table__lead--sticky {
    position: sticky;
    left: 0;
    z-index: 2;
    background: var(--table-bg);
  }

  .c-data-table__head.c-data-table__lead--sticky {
    z-index: 4;
    background: var(--table-head-solid-bg);
  }

  .c-data-table__lead--second.c-data-table__lead--sticky {
    left: 40px;
  }

  .c-data-table__lead--expand {
    padding-left: calc(var(--d-cell-px) - 6px);
  }

  .c-data-table__expand :deep(.c-icon) {
    transition: transform var(--dur-base) var(--ease-precise);
  }

  .c-data-table__expand[aria-expanded='true'] :deep(.c-icon) {
    transform: rotate(90deg);
  }

  .c-data-table__hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .c-data-table__row--selected > .c-data-table__cell {
    background: var(--table-selected-bg);
  }

  .c-data-table__row--selected > .c-data-table__lead--sticky,
  .c-data-table__row--selected > .c-data-table__cell--sticky-start,
  .c-data-table__row--selected > .c-data-table__cell--sticky-end {
    background: var(--table-selected-solid-bg);
  }

  /* The open row's detail: a slightly sunk ground under the row, no rule
     between them, so the two read as one. Closed, it takes no room. */
  .c-data-table__detail-cell {
    padding: 0;
    border-top: 0;
  }

  .c-data-table__detail--open > .c-data-table__detail-cell {
    background: var(--table-detail-bg);
  }

  .c-data-table__detail-in {
    position: sticky;
    left: 0;
    box-sizing: border-box;
    padding: 14px var(--d-cell-px) 16px;
  }

  .c-data-table__detail + .c-data-table__row > .c-data-table__cell {
    border-top: var(--bw-hair) solid var(--table-line);
  }

  .c-data-table__cell--sticky-end {
    right: 0;
  }

  .c-data-table--more-start .c-data-table__cell--sticky-start {
    box-shadow: var(--table-seam-start);
  }

  .c-data-table--more-end .c-data-table__cell--sticky-end {
    box-shadow: var(--table-seam-end);
  }

  .c-data-table__row--clickable:hover > .c-data-table__lead--sticky,
  .c-data-table__row--clickable:hover > .c-data-table__cell--sticky-start,
  .c-data-table__row--clickable:hover > .c-data-table__cell--sticky-end {
    background: color-mix(
      in oklab,
      var(--table-row-hover-solid) 4%,
      var(--table-bg)
    );
  }

  .c-data-table__state {
    padding: 0;
  }

  /* Pinned to the left edge so a table scrolled sideways still sees it. */
  .c-data-table__sentinel {
    position: sticky;
    left: 0;
    width: 1px;
    height: 1px;
    margin-top: -1px;
  }

  .c-data-table__state-in {
    position: sticky;
    left: 0;
  }

  /* More columns past the edge: a fade says so where no sticky column
     draws a seam. */
  .c-data-table::before,
  .c-data-table::after {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 5;
    width: 24px;
    pointer-events: none;
    content: '';
    opacity: 0;
    transition: opacity var(--dur-fast);
  }

  .c-data-table::before {
    left: 0;
    background: linear-gradient(to right, var(--table-fade), transparent);
  }

  .c-data-table::after {
    right: 0;
    background: linear-gradient(to left, var(--table-fade), transparent);
  }

  .c-data-table--more-start:not(
      :has(.c-data-table__cell--sticky-start)
    )::before,
  .c-data-table--more-end:not(:has(.c-data-table__cell--sticky-end))::after {
    opacity: 1;
  }
</style>
