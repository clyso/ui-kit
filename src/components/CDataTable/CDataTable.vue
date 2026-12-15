<script setup lang="ts" generic="Row extends object">
  import {
    computed,
    getCurrentInstance,
    onBeforeUnmount,
    onMounted,
    ref,
    shallowRef,
    useId,
    useSlots,
    warn,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { DropdownOption } from '../../types/dropdown';
  import type { Key } from '../../types/key';
  import type { RouteTo } from '../../types/route';
  import type { SortOrder, TableColumn, TableSort } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CCheckbox from '../CCheckbox/CCheckbox.vue';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import NoValue from '../CDescriptionItem/NoValue.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import LoadingVeil from '../CLoading/LoadingVeil.vue';
  import { provideBusy } from '../CLoading/busy';
  import { useDelayedShow, useHeldFocus } from '../CLoading/useLoadingOverlay';
  import CResult from '../CResult/CResult.vue';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import ResizeHandle from '../resize/ResizeHandle.vue';
  import { useVirtualList } from '../../composables/useVirtualList';
  import { useLocale } from '../../i18n/useLocale';
  import { leadColumn } from './leadColumn';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ HTMLAttributes & {
        /**
         * The columns: what each one shows and how. To draw a column's cells
         * yourself, use the `#cell-<key>` slot; to add content next to a
         * heading's label, use `#head-<key>`.
         */
        columns: TableColumn<Row>[];

        /**
         * The rows, shown in the order given. Clicking a sortable column's
         * heading sorts them.
         */
        data: Row[];

        /** The unique id of a row: the name of one of its fields, or a function that returns the id. */
        rowKey: keyof Row | ((row: Row) => string | number);

        /**
         * Turns each row into a link: the function returns where the row
         * leads. The text in the lead column (the first column with a
         * heading, which the column picker never hides) becomes the row's
         * link. Enter, a middle click and a ⌘/Ctrl click work as on any
         * link, and a right click opens the browser's menu for links, unless
         * `row-context-menu` gives the row its own menu. A click anywhere on
         * the row opens the link too.
         * Do not put anything clickable in that column's `#cell-<key>` slot.
         * A row for which the function returns nothing is not clickable.
         */
        rowTo?: (row: Row) => RouteTo | undefined;

        /**
         * Makes rows clickable: a click on a row emits `row-click`. Use it
         * for a row that opens a drawer; for a row that opens a page, use
         * `row-to`. The text in the lead column becomes the row's button,
         * which the keyboard and screen readers use. Do not put anything
         * clickable in that column's `#cell-<key>` slot.
         */
        clickable?: boolean;

        /**
         * Shows that rows are loading. Before any rows have arrived, skeleton
         * rows show under the header. When there are rows already (a refresh,
         * or a new sort or filter from the server), they stay in place,
         * dimmed and not clickable, with a spinner over them. As in
         * `CLoading`, the spinner appears after 200 ms and stays at least
         * 300 ms. The header still works meanwhile.
         */
        loading?: boolean;

        /** How many skeleton rows show while the first rows load. */
        skeletonRows?: number;

        /**
         * Tells the table that more rows come after the last one. When the
         * user scrolls near the end, the table emits `load-more`. Sort on the
         * server too (`manual-sort`); otherwise a sort orders only the rows
         * loaded so far.
         */
        hasMore?: boolean;

        /** Shows skeleton rows under the last row while the next rows load. */
        loadingMore?: boolean;

        // String before Boolean, or Vue casts an empty string to `true`.
        /**
         * Shows that the rows could not be loaded. The table shows an error
         * view in its frame with a Retry button, which emits `retry`. A text
         * is the cause of the error and shows under the title. An empty text
         * means no error.
         */
        error?: string | boolean;

        /**
         * Tells the table that a search or filters narrow the rows. An empty
         * table then says that nothing matches, rather than that there is
         * nothing at all.
         */
        filtered?: boolean;

        /**
         * The greatest height of the table. Past it, the table scrolls on its
         * own and the header stays in place. When left out, the page
         * scrolls.
         */
        maxHeight?: number | string;

        /**
         * Draws only the rows in view, for tables with thousands of rows. It
         * needs `max-height`. Every row is assumed to be as tall as the first
         * ones drawn, so keep each row to one line. The row that holds the
         * focus and the row whose context menu is open stay drawn wherever
         * the table is scrolled. Rows cannot expand (`#expanded`) in such a
         * table.
         */
        virtualScroll?: boolean;

        /**
         * Leaves sorting to the app. The table does not reorder the rows; it
         * only reports the column and the order through `v-model:sort`. Use
         * it when the server sorts the rows, or when the app sorts them
         * before it splits them into pages.
         */
        manualSort?: boolean;

        /** The accessible name of the table, which says what its rows are. */
        ariaLabel?: string;

        /**
         * A row's name for screen readers, used in the names of its checkbox
         * ("Select Photos"), its expand button and its context menu. When
         * left out, the row's key is used.
         */
        rowLabel?: (row: Row) => string;

        /**
         * Adds a checkbox to every row and one to the header that selects
         * them all. The keys of the selected rows are in
         * `v-model:checked-row-keys`.
         */
        checkable?: boolean;

        /** Whether a row can be selected. A row that cannot shows a disabled checkbox. */
        rowCheckable?: (row: Row) => boolean;

        /**
         * Shows a column of chevrons on the left that open and close rows,
         * when there is an `#expanded` slot. Set it to `false` when a control
         * in the row opens it instead (such as an Edit button that calls
         * `toggleExpanded`).
         */
        expandColumn?: boolean;

        /** Whether a row has anything to expand. A row that has not gets no chevron. */
        rowExpandable?: (row: Row) => boolean;

        /** Allows only one open row at a time: opening a row closes the other one. */
        single?: boolean;

        /**
         * The commands of a row's context menu, in the same form as a
         * `CDropdown`'s `options`. The menu opens on a right click on the row,
         * on the menu key or Shift + F10 pressed on a control in the row, and
         * on a long press where the browser supports it (Android). It acts
         * only on that row, whether the row is checked or not;
         * `context-menu-select` says which command was chosen and for which
         * row. When the function returns an empty list, the browser's own
         * menu opens, as it does on a text field.
         */
        rowContextMenu?: (row: Row) => DropdownOption[];

        /**
         * The height of the rows, for this table only: `compact` for a log or
         * an audit trail, `cozy` for most lists, `comfortable` for a short
         * list that is read slowly. When left out, the table follows the
         * page's density.
         */
        density?: 'compact' | 'cozy' | 'comfortable';

        /**
         * The size of the empty, no-match and error views. `auto` follows the
         * table's width: `sm` in a narrow table (in a card or a drawer), `md`
         * in a wider one. Use `lg` for a table that fills the whole page: its
         * empty and error views then show illustrations.
         */
        resultSize?: 'auto' | 'sm' | 'md' | 'lg';

        /** The accessible name of the header checkbox. When left out, the locale's text is used ("Select all rows" in English). */
        selectAllLabel?: string;

        /** The accessible name of a row's checkbox, built from the row's name (`row-label`). When left out, the locale's text is used ("Select Photos" in English). */
        selectRowLabel?: (name: string) => string;

        /** The accessible name of a closed row's chevron, built from the row's name. When left out, the locale's text is used ("Open Photos" in English). */
        openRowLabel?: (name: string) => string;

        /** The accessible name of an open row's chevron, built from the row's name. When left out, the locale's text is used ("Close Photos" in English). */
        closeRowLabel?: (name: string) => string;

        /** The heading of the chevron column, read only by screen readers. When left out, the locale's text is used ("Open" in English). */
        expandColumnLabel?: string;

        /** The accessible name of a `resizable` column's handle, built from the column's label. When left out, the locale's text is used ("Resize Bucket" in English). */
        resizeColumnLabel?: (label: string) => string;

        /** The title of the error view; the text of `error` shows under it. When left out, the locale's text is used ("Couldn’t load the rows" in English). */
        errorTitle?: string;

        /** The label of the error view's retry button. When left out, the locale's text is used ("Retry" in English). */
        retryText?: string;

        /** What screen readers announce when the spinner appears over the rows (`loading` while rows are shown). When left out, the locale's text is used ("Loading" in English). */
        loadingLabel?: string;

        /** The title of the empty view, when there is no `#empty` slot. When left out, the locale's text is used ("Nothing here yet" in English). */
        emptyText?: string;

        /** The title shown when `filtered` is set and no row matches, when there is no `#no-match` slot. When left out, the locale's text is used ("Nothing matches the filters" in English). */
        noMatchText?: string;

        /** The line under `noMatchText`. When left out, the locale's text is used ("Change the search or the filters to see more." in English). */
        noMatchDescription?: string;
      }
    >(),
    {
      rowTo: undefined,
      clickable: false,
      loading: false,
      loadingLabel: undefined,
      skeletonRows: 5,
      hasMore: false,
      loadingMore: false,
      error: false,
      filtered: false,
      maxHeight: undefined,
      virtualScroll: false,
      manualSort: false,
      ariaLabel: undefined,
      rowLabel: undefined,
      checkable: false,
      rowCheckable: undefined,
      expandColumn: true,
      rowExpandable: undefined,
      single: false,
      rowContextMenu: undefined,
      density: undefined,
      resultSize: 'auto',
      selectAllLabel: undefined,
      selectRowLabel: undefined,
      openRowLabel: undefined,
      closeRowLabel: undefined,
      expandColumnLabel: undefined,
      resizeColumnLabel: undefined,
      errorTitle: undefined,
      retryText: undefined,
      emptyText: undefined,
      noMatchText: undefined,
      noMatchDescription: undefined,
    },
  );

  /**
   * The column the table is sorted by and the order, or `null` when it is
   * not sorted. Each click on a sortable heading moves through: not sorted,
   * ascending, descending, and back to not sorted.
   */
  const sort = defineModel<TableSort | null>('sort', { default: null });

  /** The keys of the expanded rows. */
  const expanded = defineModel<(string | number)[]>('expandedRowKeys', {
    default: () => [],
  });

  /**
   * The keys of the selected rows. The header checkbox selects only the rows
   * that are shown. When the list has more pages, offering to select all of
   * them is up to the app.
   */
  const selected = defineModel<(string | number)[]>('checkedRowKeys', {
    default: () => [],
  });

  /**
   * The widths the user gave to `resizable` columns, in pixels, by column
   * key. Bind it to keep the widths: save the value and pass it back, and
   * the columns open at those widths. A width here replaces its column's
   * `width`; `{}` restores the widths set by the app.
   */
  const columnWidths = defineModel<Record<string, number>>('columnWidths', {
    default: () => ({}),
  });

  const emit = defineEmits<{
    /** Fires when the user clicks a `clickable` row (but not a control inside it), or activates the row's button from the keyboard. */
    'row-click': [row: Row, event: MouseEvent | KeyboardEvent];
    /** Fires when the user presses the Retry button in the error view. */
    retry: [];
    /** Fires when the user scrolls near the last row while `has-more` is set. Load the next rows here. */
    'load-more': [];
    /** Fires when the user chooses a command in a row's context menu. It gives the command's key and the row. It does not fire for a disabled command. */
    'context-menu-select': [key: Key, row: Row];
  }>();

  defineSlots<
    {
      /**
       * Shown when there are no rows and no filter is set. Say what is
       * missing and how to add the first one. `size` is the size the table
       * would use for its own view (`result-size`), for your own `CResult`.
       */
      empty?: (props: { size: 'sm' | 'md' | 'lg' }) => unknown;
      /** Shown when `filtered` is set and no row matches. Repeat the filters and offer to clear them. */
      'no-match'?: (props: { size: 'sm' | 'md' | 'lg' }) => unknown;
      /** The content an expanded row shows under itself, as wide as the table's frame. `collapse` closes the row. */
      expanded?: (props: { row: Row; collapse: () => void }) => unknown;
      /** Shown when `error` is set. Say what failed and why; `message` is the text of `error`, and `retry` emits `retry`. */
      error?: (props: {
        message: string | undefined;
        retry: () => void;
        size: 'sm' | 'md' | 'lg';
      }) => unknown;
    } & {
      /**
       * Draws the cells of the column with this key, empty cells included.
       * Without it, a cell shows the value as text, or a grey dash when there
       * is no value. In a column that shows a field of the row, `value` is
       * that field's value, with the field's type (a numeric `size` gives
       * `#cell-size` a number); a column that is not a field (such as the
       * actions) gets `unknown`. `toggleExpanded` opens and closes the row
       * from a control in it, such as an Edit button among the actions.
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
      /**
       * Adds content next to the label in the heading of the column with
       * this key, such as a help tip or a badge. The label stays, and it
       * alone names the sort button of a sortable column.
       */
      [name: `head-${string}`]: (props: {
        column: TableColumn<Row>;
      }) => unknown;
    }
  >();

  const slots = useSlots();
  const instance = getCurrentInstance();
  const tableId = useId();

  // ── Words: each prop wins over the locale's ──

  const locale = useLocale();
  const words = computed(() => {
    const { common, dataTable } = locale.value;

    return {
      selectAll: props.selectAllLabel ?? dataTable.selectAll,
      selectRow: props.selectRowLabel ?? dataTable.selectRow,
      openRow: props.openRowLabel ?? dataTable.openRow,
      closeRow: props.closeRowLabel ?? dataTable.closeRow,
      expandColumn: props.expandColumnLabel ?? dataTable.expandColumn,
      resizeColumn: props.resizeColumnLabel ?? dataTable.resizeColumn,
      errorTitle: props.errorTitle ?? dataTable.errorTitle,
      retry: props.retryText ?? common.retry,
      loading: props.loadingLabel ?? common.loading,
      empty: props.emptyText ?? dataTable.empty,
      noMatch: props.noMatchText ?? dataTable.noMatch,
      noMatchDescription:
        props.noMatchDescription ?? dataTable.noMatchDescription,
    };
  });

  // Only the rows in sight are drawn: the table scrolls on its own.
  const isVirtual = computed(
    () => props.virtualScroll && props.maxHeight !== undefined,
  );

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
  const hasExpanded = (): boolean => !!slots.expanded && !isVirtual.value;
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

  // A set: with thousands of rows, a search of the list for each one
  // would take seconds.
  const selectedKeys = computed(() => new Set(selected.value));

  function isSelected(row: Row): boolean {
    return selectedKeys.value.has(keyOf(row));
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

  // A sortable column with nothing in its heading has a sort button with
  // no name. Said once a column.
  const nameless = new Set<string>();

  watch(
    () => [props.columns, Object.keys(slots)] as const,
    ([columns, names]) =>
      columns
        .filter(
          (column) =>
            column.sortable &&
            !column.label &&
            !names.includes(`head-${column.key}`) &&
            !nameless.has(column.key),
        )
        .forEach((column) => {
          nameless.add(column.key);
          warn(
            `CDataTable: sortable column "${column.key}" needs a label: its sort button has no name.`,
          );
        }),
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

  // ── Context menu ──

  // The menu hangs from a dot the table puts where the row was pressed, in
  // the scrolled content: it moves with the row, and the menu closes when
  // the row goes out of sight, as a dropdown does with its trigger.
  interface RowMenu {
    row: Row;
    key: string | number;
    options: DropdownOption[];
    x: number;
    y: number;
  }

  const rowMenu = shallowRef<RowMenu>();
  const rowMenuShown = ref(false);
  // What had the focus when the menu opened: it goes back there.
  let rowMenuReturn: HTMLElement | undefined;

  // A field typed in keeps the browser's own menu: cut, copy and paste.
  const FIELD =
    'textarea, [contenteditable=""], [contenteditable="true"], input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="button"], [type="submit"], [type="reset"], [type="image"])';

  function isRowMenuOpen(row: Row): boolean {
    return rowMenuShown.value && rowMenu.value?.key === keyOf(row);
  }

  /** Opens the row's menu at a point of the window; false if it has none. */
  function openRowMenu(row: Row, x: number, y: number): boolean {
    const options = props.rowContextMenu?.(row) ?? [];
    const box = scroller.value;

    if (options.length === 0 || !box) {
      return false;
    }

    const frame = box.getBoundingClientRect();
    const focused = document.activeElement;

    rowMenuReturn =
      focused instanceof HTMLElement && focused !== document.body
        ? focused
        : undefined;
    rowMenu.value = {
      row,
      key: keyOf(row),
      options,
      x: x - frame.left - box.clientLeft + box.scrollLeft,
      y: y - frame.top - box.clientTop + box.scrollTop,
    };
    rowMenuShown.value = true;

    return true;
  }

  function setRowMenuShown(shown: boolean): void {
    rowMenuShown.value = shown;

    if (shown) {
      return;
    }

    // Closed by a key, a choice or the row going away, the menu would take
    // the focus with it; a click elsewhere moves it on from here.
    const focused = document.activeElement;

    if (
      !focused ||
      focused === document.body ||
      focused.closest('[role="menu"]')
    ) {
      rowMenuReturn?.focus({ preventScroll: true });
    }

    rowMenuReturn = undefined;
  }

  // From the keys, under the cell that holds the focus: a checkbox's own
  // input is a hidden dot.
  function cellBox(target: Element): DOMRect {
    return (target.closest('td') ?? target).getBoundingClientRect();
  }

  // The menu key and Shift + F10 on a control in the row.
  function onRowKeydown(row: Row, event: KeyboardEvent): void {
    const target = event.target as Element;
    const menuKey =
      event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');

    if (menuKey && !target.closest(FIELD)) {
      const box = cellBox(target);

      if (openRowMenu(row, box.left, box.bottom)) {
        event.preventDefault();
      }
    }
  }

  function onRowContextMenu(row: Row, event: MouseEvent): void {
    const target = event.target as Element;

    if (target.closest(FIELD)) {
      return;
    }

    // A browser that turns the menu key into this event gives no pointer:
    // the menu goes where the key itself puts it.
    const fromKeys = 'pointerType' in event && event.pointerType === '';
    const box = fromKeys ? cellBox(target) : undefined;

    if (
      openRowMenu(
        row,
        box ? box.left : event.clientX,
        box ? box.bottom : event.clientY,
      )
    ) {
      event.preventDefault();
    }
  }

  function onRowMenuSelect(key: Key): void {
    if (rowMenu.value) {
      emit('context-menu-select', key, rowMenu.value.row);
    }
  }

  // Its row refreshed, emptied or gone, or the table's menus taken away,
  // the menu has nothing to act on.
  watch(
    () =>
      rowMenuShown.value &&
      (!props.rowContextMenu ||
        refreshing.value ||
        !!outerBusy?.busy.value ||
        state.value !== 'rows' ||
        !sortedRows.value.some((row) => keyOf(row) === rowMenu.value?.key)),
    (stale) => {
      if (stale) {
        setRowMenuShown(false);
      }
    },
    { flush: 'sync' },
  );

  // ── Virtual rows ──

  // One row's height, measured from the rows drawn; 0 until then.
  const rowHeight = ref(0);
  // The header's height it was measured at: a new density changes both.
  let rowHeightAt = -1;

  // The row holding the focus: taken out as the table scrolls, it would
  // drop the focus.
  const heldKey = ref<string | number>();

  function holdRow(row: Row): void {
    heldKey.value = keyOf(row);
  }

  function releaseRow(row: Row, event: FocusEvent): void {
    const element = event.currentTarget as Element;

    if (
      !element.contains(event.relatedTarget as Node | null) &&
      heldKey.value === keyOf(row)
    ) {
      heldKey.value = undefined;
    }
  }

  // Read only while a row is kept drawn.
  const rowIndex = computed(
    () => new Map(sortedRows.value.map((row, at) => [keyOf(row), at])),
  );

  const { items: drawnItems, after: spaceAfter } = useVirtualList(scroller, {
    count: () => sortedRows.value.length,
    itemHeight: () => rowHeight.value,
    offset: () => headHeight.value,
    enabled: () => isVirtual.value,
    // Drawn wherever the scroll is: the row holding the focus, and the one
    // whose context menu is open, which gives the focus back to it.
    keep: () =>
      [heldKey.value, rowMenuShown.value ? rowMenu.value?.key : undefined]
        .map((key) => (key === undefined ? undefined : rowIndex.value.get(key)))
        .filter((at) => at !== undefined),
  });

  // Each row drawn, its place in the sorted rows, and the room of the rows
  // not drawn above it.
  const drawnRows = computed(() =>
    isVirtual.value
      ? drawnItems.value.map(({ index, space }) => ({
          row: sortedRows.value[index]!,
          index,
          space,
        }))
      : sortedRows.value.map((row, index) => ({ row, index, space: 0 })),
  );

  // The longest run of rows drawn one after another: no spacer between
  // them, and none of the rows kept apart from the rest.
  function rowsInARow(): HTMLElement[] {
    let run: HTMLElement[] = [];
    let longest: HTMLElement[] = [];
    let last = -1;

    for (const row of body.value?.querySelectorAll<HTMLElement>(
      ':scope > .c-data-table__row',
    ) ?? []) {
      const at = Number(row.getAttribute('aria-rowindex'));

      run = at === last + 1 ? run : [];
      run.push(row);
      last = at;

      if (run.length > longest.length) {
        longest = run;
      }
    }

    return longest;
  }

  // Measured once, and again when the density changes: measured as it
  // scrolls, rows a pixel apart would move the spacers under the reader.
  // The first row has no rule above it, so the rows after it count, two
  // at least.
  function measureRows(): void {
    if (
      !isVirtual.value ||
      (rowHeight.value > 0 && rowHeightAt === headHeight.value)
    ) {
      return;
    }

    const rows = rowsInARow();

    if (rows.length < 2) {
      return;
    }

    const from = rows[1]!.getBoundingClientRect();
    const to = rows[rows.length - 1]!.getBoundingClientRect();
    const height = (to.bottom - from.top) / (rows.length - 1);

    if (height > 0) {
      rowHeight.value = height;
      rowHeightAt = headHeight.value;
    }
  }

  watch(
    () =>
      isVirtual.value && state.value === 'rows' && sortedRows.value.length > 1,
    (drawn) => drawn && measureRows(),
    { flush: 'post' },
  );

  watch(
    () => props.virtualScroll && props.maxHeight === undefined,
    (unbounded) =>
      unbounded &&
      warn(
        'CDataTable: `virtual-scroll` needs `max-height`: every row is drawn.',
      ),
    { immediate: true },
  );

  watch(
    () => isVirtual.value && !!slots.expanded,
    (both) =>
      both &&
      warn(
        'CDataTable: rows do not open with `virtual-scroll`: `#expanded` is left out.',
      ),
    { immediate: true },
  );

  // ── Column widths ──

  // A column with no `minWidth` is dragged no narrower than this.
  const RESIZE_MIN = 48;

  // The heading cells, by column key: a resizable column's handle
  // measures its own.
  const heads = new Map<string, HTMLElement>();

  // The frame, the table and the heading cells: a change of size moves
  // the fades and the handles' widths.
  let resizeObserver: ResizeObserver | undefined;

  interface ResizeRange {
    now: number;
    min: number;
    max: number;
  }

  // Each resizable column's width as drawn and how far it goes: what its
  // handle tells a screen reader. Measured, so empty until mounted.
  const resizeRanges = ref<Record<string, ResizeRange>>({});
  // The column whose handle is being dragged.
  const resizing = ref<string>();
  // The column whose handle's tail (over the next heading) is hovered:
  // its handle lights up.
  const tailHovered = ref<string>();

  // Also its heading's `min-width`: a table wider than its frame would
  // otherwise take some of it back for the columns beside it.
  function userWidth(column: TableColumn<Row>): number | undefined {
    return column.resizable ? columnWidths.value[column.key] : undefined;
  }

  function widthOf(column: TableColumn<Row>): number | string | undefined {
    return userWidth(column) ?? column.width;
  }

  // A sortable heading's button; what a heading shows besides it.
  function headId(column: TableColumn<Row>, part: 'sort' | 'head'): string {
    return `${tableId}-${part}-${encodeURIComponent(column.key)}`;
  }

  // What `#head-<key>` draws in a sortable heading, when it draws anything:
  // the name of a sort button with no label.
  function headSlotId(column: TableColumn<Row>): string | undefined {
    return slots[`head-${column.key}`] ? headId(column, 'head') : undefined;
  }

  // A resizable heading is named by its label alone: its handle's name
  // and width would be read as part of it.
  function headLabelledBy(column: TableColumn<Row>): string | undefined {
    if (!column.resizable) {
      return undefined;
    }

    if (!column.sortable) {
      return headId(column, 'head');
    }

    const slotId = headSlotId(column);

    if (!column.label) {
      return slotId;
    }

    return slotId
      ? `${headId(column, 'sort')} ${slotId}`
      : headId(column, 'sort');
  }

  // The column whose handle goes on over this heading's left padding: the
  // one before it, unless that one is sticky and reaches over it itself.
  function handleTailOf(index: number): TableColumn<Row> | undefined {
    const before = shownColumns.value[index - 1];

    return before?.resizable && before.sticky !== 'start' ? before : undefined;
  }

  function setHead(key: string, element: unknown): void {
    const old = heads.get(key);

    if (old === element) {
      return;
    }

    if (old) {
      resizeObserver?.unobserve(old);
      heads.delete(key);
    }

    if (element instanceof HTMLElement) {
      heads.set(key, element);
      resizeObserver?.observe(element);
    }
  }

  // A length written in CSS ("12rem"), in pixels as the cell draws it.
  function pixels(
    value: number | string | undefined,
    cell: HTMLElement,
  ): number | undefined {
    if (typeof value !== 'string') {
      return value;
    }

    const probe = document.createElement('div');

    probe.style.position = 'absolute';
    probe.style.width = value;
    cell.append(probe);

    const width = probe.getBoundingClientRect().width;

    probe.remove();

    return width;
  }

  function measureWidths(): void {
    const ranges: Record<string, ResizeRange> = {};

    for (const column of shownColumns.value) {
      const head = heads.get(column.key);

      if (!column.resizable || !head) {
        continue;
      }

      const now = Math.round(head.getBoundingClientRect().width);
      const min = Math.round(pixels(column.minWidth, head) ?? RESIZE_MIN);
      // Left out, no wider than the frame: past it, one column is all
      // that shows.
      const max = Math.round(
        Math.max(
          min,
          pixels(column.maxWidth, head) ?? Math.max(viewWidth.value, now),
        ),
      );

      ranges[column.key] = { now, min, max };
    }

    if (JSON.stringify(ranges) !== JSON.stringify(resizeRanges.value)) {
      resizeRanges.value = ranges;
    }
  }

  // Before it is measured (on the server), the width the user or the app
  // gave it in pixels.
  function widthNow(column: TableColumn<Row>): number | undefined {
    const width = widthOf(column);

    return (
      resizeRanges.value[column.key]?.now ??
      (typeof width === 'number' ? width : undefined)
    );
  }

  function setWidth(column: TableColumn<Row>, width: number): void {
    const range = resizeRanges.value[column.key];
    const next = Math.round(
      range ? Math.min(Math.max(width, range.min), range.max) : width,
    );

    if (columnWidths.value[column.key] !== next) {
      columnWidths.value = { ...columnWidths.value, [column.key]: next };
    }
  }

  // Each move starts from the width as drawn: a column its text holds
  // wider than asked grows again at once.
  let drag: { key: string; width: number } | undefined;

  function onResizeStart(column: TableColumn<Row>): void {
    const head = heads.get(column.key);

    if (!head) {
      return;
    }

    measureWidths();
    drag = { key: column.key, width: head.getBoundingClientRect().width };
    resizing.value = column.key;
  }

  function onResizeDrag(column: TableColumn<Row>, delta: number): void {
    if (drag?.key === column.key) {
      setWidth(column, drag.width + delta);
    }
  }

  function onResizeEnd(): void {
    drag = undefined;
    resizing.value = undefined;
  }

  // An arrow key: a step from the width as drawn. Home and End: its
  // narrowest and its widest, as on a window splitter.
  function onResizeKey(
    column: TableColumn<Row>,
    move: number | 'min' | 'max',
  ): void {
    const head = heads.get(column.key);

    if (!head) {
      return;
    }

    measureWidths();

    const range = resizeRanges.value[column.key];
    const width =
      move === 'min'
        ? range?.min
        : move === 'max'
          ? range?.max
          : head.getBoundingClientRect().width + move;

    if (width !== undefined) {
      setWidth(column, width);
    }
  }

  // A new width, or a column shown or hidden, moves the others' edges.
  watch([columnWidths, shownColumns], measureWidths, { flush: 'post' });

  function measure(): void {
    measureScroll();
    measureWidths();
    measureRows();
  }

  onMounted(() => {
    measure();

    if (typeof ResizeObserver !== 'undefined' && scroller.value) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(scroller.value);
      resizeObserver.observe(scroller.value.firstElementChild as Element);
      heads.forEach((head) => resizeObserver?.observe(head));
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

  // A column the user widened widens the table, which then scrolls.
  const minTableWidth = computed(() => {
    const widths = shownColumns.value.map(
      (column) =>
        length(userWidth(column) ?? column.minWidth ?? column.width) ?? '6rem',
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
      'c-data-table--resizing': resizing !== undefined,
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
        :aria-rowcount="
          isVirtual ? (hasMore ? -1 : sortedRows.length + 1) : undefined
        "
      >
        <thead>
          <tr :aria-rowindex="isVirtual ? 1 : undefined">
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
                :aria-label="words.selectAll"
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
              <span class="c-visually-hidden">{{ words.expandColumn }}</span>
            </th>
            <th
              v-for="(column, index) in shownColumns"
              :key="column.key"
              :ref="(element) => setHead(column.key, element)"
              scope="col"
              class="c-data-table__head"
              :class="[
                `c-data-table__cell--${column.align ?? (column.type === 'actions' ? 'right' : 'left')}`,
                column.type && `c-data-table__cell--${column.type}`,
                column.sticky && `c-data-table__cell--sticky-${column.sticky}`,
                {
                  'c-data-table__head--sorted': orderOf(column),
                  'c-data-table__head--resizable': column.resizable,
                },
              ]"
              :style="{
                width: length(widthOf(column)),
                minWidth: length(userWidth(column) ?? column.minWidth),
              }"
              :aria-sort="ariaSort(column)"
              :aria-labelledby="headLabelledBy(column)"
            >
              <span
                v-if="column.sortable"
                class="c-data-table__sort"
              >
                <!-- The label is the button's text, so its name is what is
                     shown, read once. What #head-<key> draws stays outside
                     it, pressed on its own (a help tip) and out of its name;
                     the button's ::after covers the cell, so a click
                     anywhere else on it sorts. -->
                <button
                  :id="headId(column, 'sort')"
                  type="button"
                  class="c-data-table__sort-button"
                  :aria-labelledby="
                    column.label ? undefined : headSlotId(column)
                  "
                  @click="toggleSort(column)"
                >
                  {{ column.label }}
                </button>
                <!-- Beside it, a word apart. -->
                <span
                  v-if="$slots[`head-${column.key}`]"
                  :id="headId(column, 'head')"
                  class="c-data-table__sort-label"
                  >{{ ' '
                  }}<slot
                    :name="`head-${column.key}`"
                    :column="column"
                  ></slot
                ></span>
                <CIcon
                  class="c-data-table__sort-icon"
                  :class="{
                    'c-data-table__sort-icon--desc': orderOf(column) === 'desc',
                  }"
                  name="chevron-up"
                />
              </span>
              <span
                v-else
                :id="headId(column, 'head')"
                >{{ column.label
                }}<template v-if="$slots[`head-${column.key}`]"
                  >{{ ' '
                  }}<slot
                    :name="`head-${column.key}`"
                    :column="column"
                  ></slot></template
              ></span>
              <!-- The previous column's handle goes on over this cell's left
                   padding, so it is as wide as a finger. A sticky column's
                   handle reaches over this cell itself. -->
              <ResizeHandle
                v-if="handleTailOf(index)"
                class="c-data-table__resize-tail"
                aria-hidden="true"
                @drag-start="onResizeStart(handleTailOf(index)!)"
                @drag="(delta) => onResizeDrag(handleTailOf(index)!, delta)"
                @drag-end="onResizeEnd"
                @pointerenter="tailHovered = handleTailOf(index)!.key"
                @pointerleave="tailHovered = undefined"
              />
              <!-- On the cell's right edge, over its padding: it sets the
                   column's width, dragged or with the keyboard. -->
              <ResizeHandle
                v-if="column.resizable"
                class="c-data-table__resize"
                :class="{
                  'c-data-table__resize--dragging': resizing === column.key,
                }"
                :lit="resizing === column.key || tailHovered === column.key"
                role="separator"
                aria-orientation="vertical"
                :aria-label="words.resizeColumn(column.label || column.key)"
                :aria-valuenow="widthNow(column)"
                :aria-valuemin="resizeRanges[column.key]?.min"
                :aria-valuemax="resizeRanges[column.key]?.max"
                tabindex="0"
                @drag-start="onResizeStart(column)"
                @drag="(delta) => onResizeDrag(column, delta)"
                @drag-end="onResizeEnd"
                @step="(delta) => onResizeKey(column, delta)"
                @home="onResizeKey(column, 'min')"
                @end="onResizeKey(column, 'max')"
              />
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
            v-for="({ row, index, space }, at) in drawnRows"
            :key="keyOf(row)"
          >
            <!-- The rows not drawn above this one. The first spacer stands
                 for the first row too, which has no rule above it: the row
                 drawn under it now has one. -->
            <tr
              v-if="space > 0"
              class="c-data-table__spacer"
              aria-hidden="true"
            >
              <td
                :colspan="columnCount()"
                :style="{
                  height:
                    at === 0
                      ? `calc(${space}px - var(--bw-hair))`
                      : `${space}px`,
                }"
              ></td>
            </tr>
            <tr
              class="c-data-table__row"
              :aria-rowindex="isVirtual ? index + 2 : undefined"
              :class="{
                'c-data-table__row--clickable': isClickable(row),
                'c-data-table__row--selected': isSelected(row),
                'c-data-table__row--open': isExpanded(row),
                'c-data-table__row--menu': isRowMenuOpen(row),
              }"
              @click="onRowClick(row, $event)"
              @auxclick="onRowAuxClick(row, $event)"
              @contextmenu="onRowContextMenu(row, $event)"
              @keydown="onRowKeydown(row, $event)"
              @focusin="holdRow(row)"
              @focusout="releaseRow(row, $event)"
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
                  :aria-label="words.selectRow(nameOf(row))"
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
                      ? words.closeRow(nameOf(row))
                      : words.openRow(nameOf(row))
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
                    ><NoValue v-if="textOf(row, column) === ''" /><template
                      v-else
                      >{{ textOf(row, column) }}</template
                    ></slot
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
                  ><NoValue v-if="textOf(row, column) === ''" /><template
                    v-else
                    >{{ textOf(row, column) }}</template
                  ></slot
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
          <tr
            v-if="spaceAfter > 0"
            class="c-data-table__spacer"
            aria-hidden="true"
          >
            <td
              :colspan="columnCount()"
              :style="{ height: `${spaceAfter}px` }"
            ></td>
          </tr>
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
              <!-- In the cell's line, as wide as its bar: the column's
                   alignment places it as it does the text. -->
              <div
                class="c-data-table__skeleton"
                :style="{
                  width:
                    column.type === 'actions'
                      ? '3.5rem'
                      : `${50 + ((index * 17 + column.key.length * 7) % 40)}%`,
                }"
              >
                <CSkeleton type="text" />
              </div>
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
                      :title="words.errorTitle"
                      :description="errorMessage"
                    >
                      <template #actions>
                        <CButton
                          :size="resultButtonSize"
                          icon="refresh"
                          @click="retry"
                          >{{ words.retry }}</CButton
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
                      :title="words.noMatch"
                      :description="words.noMatchDescription"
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
                      :title="words.empty"
                    />
                  </slot>
                </template>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <CDropdown
        v-if="rowContextMenu"
        :show="rowMenuShown"
        :options="rowMenu?.options ?? []"
        :aria-label="rowMenu && nameOf(rowMenu.row)"
        @update:show="setRowMenuShown"
        @select="onRowMenuSelect"
        @contextmenu.prevent
      >
        <span
          class="c-data-table__menu-at"
          :style="{ left: `${rowMenu?.x ?? 0}px`, top: `${rowMenu?.y ?? 0}px` }"
          :hidden="!rowMenuShown"
          aria-hidden="true"
        ></span>
      </CDropdown>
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
        :announce="words.loading"
      />
    </div>
  </div>
</template>

<style scoped>
  /* The frame holds the header, the rows and every state, so the header
     never moves. Density comes from the page, or from `data-density` on
     the table itself. A layer of its own: its sticky head and columns,
     seams and busy layer stack inside it, never over what is outside the
     table, such as a page's sticky bar. */
  .c-data-table {
    position: relative;
    isolation: isolate;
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
    position: relative;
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
     it read as one more row of data. A column's `width` and `minWidth`
     count its padding, as in Ant Design and Element Plus. */
  .c-data-table__head {
    box-sizing: border-box;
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

  /* The frame of the sort button and of the resize handle: a heading cell
     that does not stick. No weight, so a sticky header or column keeps
     its own position. */
  :where(
    .c-data-table__head:has(> .c-data-table__sort),
    .c-data-table__head--resizable,
    .c-data-table__head:has(> .c-data-table__resize-tail)
  ) {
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
    --icon-size: var(--table-sort-icon);
    --icon-stroke: 2;

    display: flex;
    gap: var(--table-sort-gap);
    align-items: center;
    width: 100%;
    cursor: pointer;
    border-radius: var(--radius-sm);
  }

  /* The label, set as the heading's text. */
  .c-data-table__sort-button {
    padding: 0;
    margin: 0;
    font: inherit;
    color: inherit;
    text-align: inherit;
    text-transform: inherit;
    letter-spacing: inherit;
    white-space: inherit;
    cursor: pointer;
    background: none;
    border: none;
    outline: none;
  }

  /* It covers the whole heading cell, its padding too: a press anywhere
     on it sorts, and the target is the cell's size. */
  .c-data-table__sort-button::after {
    position: absolute;
    inset: 0;
    content: '';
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
    outline: var(--focus-ring-width) solid transparent;
    box-shadow: var(--ring-out);
  }

  /* Its opacity draws it over the button's cover: a click on it goes
     through to the button. */
  .c-data-table__sort-icon {
    flex: none;
    pointer-events: none;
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

  /* A resizable column's handle: a grip as wide as a finger, centred on
     the column's edge, half over this heading's right padding and half
     over the next one's left padding (the tail), each in its own cell so
     neither is drawn under the other. It stays clear of the labels and
     sort arrows, and sits over the sort buttons. A short rule marks the
     edge at rest, found without a hover on a touch screen; hovered,
     focused or dragged, it runs the cell's height and lights up. */
  .c-data-table__resize,
  .c-data-table__resize-tail {
    --_half: max(calc(var(--target-min) / 2), var(--d-cell-px));

    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 2;
    width: var(--_half);
  }

  .c-data-table__resize {
    --_resize-line: var(--table-resize-line);
    --_resize-active: var(--table-resize-active);
    --_resize-inset: 25%;

    right: 0;
  }

  .c-data-table__resize-tail {
    left: 0;
  }

  /* A sticky column is drawn over its neighbour, which slides under it:
     its handle reaches over the next cell itself. */
  .c-data-table__cell--sticky-start > .c-data-table__resize {
    --_edge: var(--_half);

    right: calc(-1 * var(--_half));
    width: calc(2 * var(--_half));
  }

  /* The last column's stays inside the table. */
  .c-data-table__head:last-child > .c-data-table__resize {
    --_edge: 0;

    right: 0;
    width: calc(2 * var(--_half));
  }

  /* A sticky heading's tail belongs to a column scrolled away under it. */
  .c-data-table--more-start
    .c-data-table__cell--sticky-start
    > .c-data-table__resize-tail,
  .c-data-table--more-end
    .c-data-table__cell--sticky-end
    > .c-data-table__resize-tail {
    display: none;
  }

  /* The kit's resize edge, its line on the column's edge, a short rule
     at rest. */
  .c-data-table__resize::before {
    right: var(--_edge, 0);
    left: auto;
    transform: none;
  }

  /* The tail only takes the pointer: its column's handle draws the line. */
  .c-data-table__resize-tail::before {
    content: none;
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
     numbers, which are what people look for, stand out. Neither wraps:
     an id broken at its hyphen, or "412.6 GB" at its space, cannot be
     read; a narrow table scrolls sideways instead. */
  .c-data-table__cell.c-data-table__cell--number,
  .c-data-table__cell.c-data-table__cell--id {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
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
    gap: var(--table-actions-gap);
    align-items: center;
    vertical-align: middle;
  }

  /* Only a row that opens something lights up. */
  .c-data-table__row--clickable {
    cursor: pointer;
  }

  /* The row a context menu is open for stays lit while the pointer is in
     the menu. */
  .c-data-table__row--clickable:hover > .c-data-table__cell,
  .c-data-table__row--menu > .c-data-table__cell {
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
    width: var(--table-lead-w);
    min-width: var(--table-lead-w);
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
    left: var(--table-lead-w);
  }

  .c-data-table__lead--expand {
    padding-left: calc(var(--d-cell-px) - var(--table-expand-pull));
  }

  .c-data-table__expand :deep(.c-icon) {
    transition: transform var(--dur-base) var(--ease-precise);
  }

  .c-data-table__expand[aria-expanded='true'] :deep(.c-icon) {
    transform: rotate(90deg);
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
    padding: var(--table-detail-pad-top) var(--d-cell-px) var(--space-4);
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
  .c-data-table__row--clickable:hover > .c-data-table__cell--sticky-end,
  .c-data-table__row--menu > .c-data-table__lead--sticky,
  .c-data-table__row--menu > .c-data-table__cell--sticky-start,
  .c-data-table__row--menu > .c-data-table__cell--sticky-end {
    background: color-mix(
      in oklab,
      var(--table-row-hover-solid) 4%,
      var(--table-bg)
    );
  }

  .c-data-table__state {
    padding: 0;
  }

  /* A skeleton bar in the cell's line, at the top of it: the line keeps
     the height of the text it stands for. */
  .c-data-table__skeleton {
    display: inline-block;
    vertical-align: top;
  }

  /* The room the rows not drawn take, in a table with `virtual-scroll`. */
  .c-data-table__spacer > td {
    padding: 0;
    border: 0;
  }

  /* Pinned to the left edge so a table scrolled sideways still sees it. */
  .c-data-table__sentinel {
    position: sticky;
    left: 0;
    width: var(--table-sentinel-size);
    height: var(--table-sentinel-size);
    margin-top: calc(-1 * var(--table-sentinel-size));
  }

  .c-data-table__state-in {
    position: sticky;
    left: 0;
  }

  /* Where a row's context menu opens. Over the sticky cells, so the row it
     was opened on never covers it; under the sticky header, which does
     when the row scrolls beneath. */
  .c-data-table__menu-at {
    position: absolute;
    z-index: 2;
    width: var(--table-menu-anchor-size);
    height: var(--table-menu-anchor-size);
  }

  /* More columns past the edge: a fade says so where no sticky column
     draws a seam. */
  .c-data-table::before,
  .c-data-table::after {
    position: absolute;
    top: 0;
    bottom: 0;
    z-index: 5;
    width: var(--table-fade-w);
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

  /* While a column is dragged, wherever the pointer goes: the cursor
     stays, and no text is selected. */
  .c-data-table--resizing,
  .c-data-table--resizing * {
    cursor: col-resize;
    user-select: none;
  }
</style>
