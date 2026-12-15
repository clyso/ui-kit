<script setup lang="ts" generic="Row extends object">
  import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
  import type { ButtonHTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { DropdownOption } from '../../types/dropdown';
  import type { Key } from '../../types/key';
  import type { TableColumn } from '../../types/table';
  import CButton from '../CButton/CButton.vue';
  import CCheckbox from '../CCheckbox/CCheckbox.vue';
  import CDropdown from '../CDropdown/CDropdown.vue';
  import CIcon from '../CIcon/CIcon.vue';
  import CPopover from '../CPopover/CPopover.vue';
  import CText from '../CText/CText.vue';
  import { leadColumn } from '../CDataTable/leadColumn';

  // Attributes (an id, a test id, aria-*, a class) go to its button, not
  // to the `CDropdown` around it, whose menu is drawn only while open.
  defineOptions({ inheritAttrs: false });

  // Native attributes (`ButtonHTMLAttributes`), `class` and `style` go to its
  // `<button>` (a `CButton`).
  const props = withDefaults(
    defineProps<
      /* @vue-ignore */ Omit<
        ButtonHTMLAttributes,
        'color' | 'disabled' | 'type' | 'draggable'
      > & {
        /**
         * The text of the button and the heading of its list. If you leave
         * it out, the locale's text is used ("Columns" in English).
         */
        label?: string;

        /**
         * The text of the Reset item, which brings back the columns as the
         * app first set them (and, with `draggable`, in their first order).
         * If you leave it out, the locale's text is used ("Reset" in
         * English).
         */
        resetText?: string;

        /**
         * The button's size. Give it the size of the filters beside it.
         * `sm` (30 px, the default) suits a toolbar. `md` changes with the
         * density and goes beside `md` filters. `lg` (44 px) goes beside large
         * filters, and `touch` (44 px or more) suits screens used with a
         * finger.
         */
        size?: 'sm' | 'md' | 'lg' | 'touch';

        /**
         * Lets the user also change the order of the columns. The button
         * then opens a panel with a checkbox for each column. Each row has a
         * handle to drag it, and up and down buttons for the keyboard and
         * touch screens; Alt with the up or down arrow on a row moves it too.
         * The new order comes back through `v-model:columns`, so the table
         * follows it. The first column, which names the rows, cannot be
         * moved.
         */
        draggable?: boolean;
      }
    >(),
    {
      label: undefined,
      resetText: undefined,
      size: 'sm',
      draggable: false,
    },
  );

  /**
   * The table's columns (`v-model:columns`). Pass the same array to the
   * table. The picker turns each column's `hidden` on and off and, with
   * `draggable`, changes their order. A column without a `label`, such as
   * the actions column, is not listed and keeps its place. The first shown
   * column with a label names the rows, so it cannot be hidden or moved.
   */
  const columns = defineModel<TableColumn<Row>[]>('columns', {
    required: true,
  });

  // What Reset goes back to: each column as the picker first saw it, so
  // columns that arrive later (loaded) are taken as they come.
  const initial = new Map<string, boolean>();
  // The keys in their first order; a column that arrives later goes after
  // the one it came in behind.
  const firstOrder: string[] = [];

  watch(
    columns,
    (current) => {
      current.forEach((column, index) => {
        if (!initial.has(column.key)) {
          initial.set(column.key, !!column.hidden);

          const before = current[index - 1]?.key;

          firstOrder.splice(
            before === undefined ? 0 : firstOrder.indexOf(before) + 1,
            0,
            column.key,
          );
        }
      });
    },
    { immediate: true },
  );

  const RESET_KEY = '__reset';

  const locale = useLocale();
  const words = computed(() => locale.value.columnPicker);
  const name = computed(() => props.label ?? words.value.label);
  const resetName = computed(() => props.resetText ?? words.value.reset);

  function isListed(column: TableColumn<Row>): boolean {
    return !!column.label && column.type !== 'actions';
  }

  const listed = computed(() => columns.value.filter(isListed));

  // The table's lead column names each row: it stays.
  const lockedKey = computed(() => leadColumn(columns.value)?.key);

  function inFirstOrder(list: TableColumn<Row>[]): TableColumn<Row>[] {
    return [...list].sort(
      (a, b) => firstOrder.indexOf(a.key) - firstOrder.indexOf(b.key),
    );
  }

  const changed = computed(
    () =>
      columns.value.some(
        (column) => !!column.hidden !== (initial.get(column.key) ?? false),
      ) ||
      (props.draggable &&
        inFirstOrder(listed.value).some(
          (column, index) => column.key !== listed.value[index]?.key,
        )),
  );

  // Reset is the last item, under a divider: a row of the menu, so the
  // arrow keys reach it like the columns.
  const options = computed<DropdownOption[]>(() => [
    ...listed.value.map((column) => ({
      key: column.key,
      label: column.label ?? column.key,
      checked: !column.hidden,
      disabled: column.key === lockedKey.value,
    })),
    { type: 'divider' as const },
    {
      key: RESET_KEY,
      label: resetName.value,
      icon: 'refresh' as const,
      disabled: !changed.value,
    },
  ]);

  function toggle(key: Key): void {
    if (key === RESET_KEY) {
      reset();

      return;
    }

    columns.value = columns.value.map((column) =>
      column.key === key ? { ...column, hidden: !column.hidden } : column,
    );
  }

  function reset(): void {
    // Only the listed columns move back; the others keep their places.
    const first = props.draggable ? inFirstOrder(listed.value) : undefined;
    let next = 0;

    columns.value = columns.value.map((column) => {
      const placed = first && isListed(column) ? first[next++]! : column;

      return { ...placed, hidden: initial.get(placed.key) ?? false };
    });
  }

  // ── Order (draggable) ──

  const panelSize = computed(() => (props.size === 'touch' ? 'touch' : 'sm'));
  const list = ref<HTMLElement | null>(null);
  const announcement = ref('');

  function indexOf(key: string): number {
    return listed.value.findIndex((column) => column.key === key);
  }

  /**
   * The first and last places a listed column can take: never across the
   * lead column, which takes none.
   */
  function range(from: number): [number, number] | undefined {
    const locked =
      lockedKey.value === undefined ? -1 : indexOf(lockedKey.value);
    const last = listed.value.length - 1;

    if (from < 0 || from === locked) {
      return undefined;
    }

    if (locked < 0) {
      return [0, last];
    }

    return from > locked ? [locked + 1, last] : [0, locked - 1];
  }

  function canMove(key: string, by: number): boolean {
    const from = indexOf(key);
    const places = range(from);

    return !!places && from + by >= places[0] && from + by <= places[1];
  }

  function moveTo(from: number, to: number): void {
    const order = [...listed.value];
    const [column] = order.splice(from, 1);

    if (!column) {
      return;
    }

    order.splice(to, 0, column);

    let next = 0;

    columns.value = columns.value.map((each) =>
      isListed(each) ? order[next++]! : each,
    );
    announcement.value = words.value.moved(
      column.label ?? column.key,
      to + 1,
      order.length,
    );
  }

  function rowOf(key: string): HTMLElement | undefined {
    return [
      ...(list.value?.querySelectorAll<HTMLElement>(':scope > [data-key]') ??
        []),
    ].find((row) => row.dataset.key === key);
  }

  /**
   * After a move the focus stays on the control it was on, in the moved
   * row; a button that can go no further hands it to the row's other one.
   */
  async function keepFocus(key: string, control: HTMLElement | null) {
    await nextTick();

    const row = rowOf(key);
    const usable = (el: HTMLElement | null | undefined) =>
      !!el && el.isConnected && !(el as HTMLButtonElement).disabled;
    const target = usable(control)
      ? control
      : (row?.querySelector<HTMLElement>('[data-move]:not(:disabled)') ??
        row?.querySelector<HTMLElement>('input'));

    if (target && document.activeElement !== target) {
      target.focus();
    }
  }

  function step(key: string, by: number, control: HTMLElement | null): void {
    if (!canMove(key, by)) {
      return;
    }

    const from = indexOf(key);

    moveTo(from, from + by);
    void keepFocus(key, control);
  }

  function onRowKeydown(key: string, event: KeyboardEvent): void {
    if (
      !event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')
    ) {
      return;
    }

    event.preventDefault();
    step(
      key,
      event.key === 'ArrowUp' ? -1 : 1,
      document.activeElement as HTMLElement | null,
    );
  }

  // ── Dragging by the grip: a mouse, a finger or a pen ──

  const dragKey = ref<string>();
  // The gap the dragged row lands in: 0 above the first row, the row count
  // under the last. Unset while it would land where it is.
  const dropGap = ref<number>();
  let grip: HTMLElement | null = null;
  let pointerId = 0;

  function onGripDown(key: string, event: PointerEvent): void {
    if (event.button !== 0 || !range(indexOf(key))) {
      return;
    }

    // No text selection, and no scroll on a touch screen (`touch-action`).
    event.preventDefault();
    grip = event.currentTarget as HTMLElement;
    pointerId = event.pointerId;
    grip.setPointerCapture?.(pointerId);
    dragKey.value = key;
    dropGap.value = undefined;
    window.addEventListener('keydown', onDragKeydown, true);
  }

  function onGripMove(event: PointerEvent): void {
    if (dragKey.value === undefined) {
      return;
    }

    const from = indexOf(dragKey.value);
    const places = range(from);

    if (!places) {
      return;
    }

    const rows = [
      ...(list.value?.querySelectorAll<HTMLElement>(':scope > [data-key]') ??
        []),
    ];
    const above = rows.filter((row) => {
      const rect = row.getBoundingClientRect();

      return rect.top + rect.height / 2 < event.clientY;
    }).length;
    const gap = Math.min(Math.max(above, places[0]), places[1] + 1);

    dropGap.value = gap === from || gap === from + 1 ? undefined : gap;
  }

  function onGripUp(): void {
    const key = dragKey.value;
    const gap = dropGap.value;

    endDrag();

    if (key !== undefined && gap !== undefined) {
      const from = indexOf(key);

      moveTo(from, gap > from ? gap - 1 : gap);
    }
  }

  function endDrag(): void {
    if (dragKey.value === undefined) {
      return;
    }

    dragKey.value = undefined;
    dropGap.value = undefined;
    window.removeEventListener('keydown', onDragKeydown, true);

    if (grip?.hasPointerCapture?.(pointerId)) {
      grip.releasePointerCapture(pointerId);
    }

    grip = null;
  }

  // Esc drops the drag where it started; the panel stays open.
  function onDragKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      endDrag();
    }
  }

  onBeforeUnmount(endDrag);

  function onResetClick(event: MouseEvent): void {
    const panel = (event.currentTarget as HTMLElement).closest<HTMLElement>(
      '[role="dialog"]',
    );

    reset();
    // Reset turns itself off: the focus stays in the panel.
    void nextTick(() => {
      if (!panel?.contains(document.activeElement)) {
        panel?.focus({ preventScroll: true });
      }
    });
  }
</script>

<template>
  <CPopover
    v-if="props.draggable"
    placement="bottom-end"
    :show-arrow="false"
    flush
  >
    <CButton
      v-bind="$attrs"
      class="c-column-picker"
      :size="props.size"
    >
      <template #icon>
        <CIcon name="columns" />
      </template>
      {{ name }}
    </CButton>

    <template #header>
      <CText
        class="c-column-picker__title"
        eyebrow
        >{{ name }}</CText
      >
    </template>

    <template #content>
      <ul
        ref="list"
        class="c-column-picker__list"
        role="list"
      >
        <li
          v-for="(column, index) in listed"
          :key="column.key"
          class="c-column-picker__row"
          :class="{
            'c-column-picker__row--dragging': dragKey === column.key,
            'c-column-picker__row--drop-before': dropGap === index,
            'c-column-picker__row--drop-after':
              index === listed.length - 1 && dropGap === listed.length,
          }"
          :data-key="column.key"
          @keydown="onRowKeydown(column.key, $event)"
        >
          <!-- The keyboard and screen readers move a row with its buttons. -->
          <span
            v-if="column.key !== lockedKey"
            class="c-column-picker__grip"
            aria-hidden="true"
            @pointerdown="onGripDown(column.key, $event)"
            @pointermove="onGripMove"
            @pointerup="onGripUp"
            @pointercancel="endDrag"
            @lostpointercapture="endDrag"
          >
            <CIcon
              name="grip-vertical"
              size="sm"
            />
          </span>
          <span
            v-else
            class="c-column-picker__grip c-column-picker__grip--none"
            aria-hidden="true"
          ></span>

          <CCheckbox
            class="c-column-picker__check"
            :model-value="!column.hidden"
            :disabled="column.key === lockedKey"
            :label="column.label"
            @update:model-value="toggle(column.key)"
          />

          <CButton
            variant="ghost"
            :size="panelSize"
            icon="arrow-up"
            :label="words.moveUp(column.label ?? column.key)"
            :disabled="!canMove(column.key, -1)"
            data-move="up"
            @click="step(column.key, -1, $event.currentTarget as HTMLElement)"
          />
          <CButton
            variant="ghost"
            :size="panelSize"
            icon="arrow-down"
            :label="words.moveDown(column.label ?? column.key)"
            :disabled="!canMove(column.key, 1)"
            data-move="down"
            @click="step(column.key, 1, $event.currentTarget as HTMLElement)"
          />
        </li>
      </ul>

      <span
        class="c-visually-hidden"
        aria-live="polite"
        >{{ announcement }}</span
      >
    </template>

    <template #footer>
      <CButton
        variant="ghost"
        :size="panelSize"
        icon="refresh"
        :disabled="!changed"
        @click="onResetClick"
      >
        {{ resetName }}
      </CButton>
    </template>
  </CPopover>

  <CDropdown
    v-else
    :options="options"
    :aria-label="name"
    placement="bottom-end"
    @select="toggle"
  >
    <CButton
      v-bind="$attrs"
      class="c-column-picker"
      :size="props.size"
    >
      <template #icon>
        <CIcon name="columns" />
      </template>
      {{ name }}
    </CButton>

    <template #header>
      <CText
        class="c-column-picker__title"
        eyebrow
        >{{ name }}</CText
      >
    </template>
  </CDropdown>
</template>

<style scoped>
  /* A CText eyebrow in the theme's colour. */
  .c-column-picker__title {
    --text-eyebrow-fg: var(--dropdown-meta-fg);
  }

  .c-column-picker__list {
    box-sizing: border-box;
    min-width: var(--dropdown-min-width);
    padding: var(--space-1) 0;
    margin: 0;
    list-style: none;
  }

  .c-column-picker__row {
    position: relative;
    display: flex;
    gap: var(--space-1);
    align-items: center;
    min-height: var(--dropdown-item-h);
    padding: 0 var(--space-2) 0 var(--space-1);
  }

  .c-column-picker__row--dragging {
    background: var(--colpick-drag-bg);
  }

  /* Where the dragged row lands: a line in the gap above a row, or under
     the last. */
  .c-column-picker__row--drop-before::before,
  .c-column-picker__row--drop-after::after {
    position: absolute;
    right: var(--space-2);
    left: var(--space-1);
    pointer-events: none;
    content: '';
    border-top: var(--bw-base) solid var(--colpick-drop);
  }

  .c-column-picker__row--drop-before::before {
    top: calc(var(--bw-base) / -2);
  }

  .c-column-picker__row--drop-after::after {
    bottom: calc(var(--bw-base) / -2);
  }

  .c-column-picker__grip {
    display: flex;
    flex: none;
    align-items: center;
    align-self: stretch;
    justify-content: center;
    width: var(--ico-xl);
    color: var(--colpick-grip-fg);
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .c-column-picker__row--dragging .c-column-picker__grip {
    cursor: grabbing;
  }

  .c-column-picker__grip--none {
    cursor: default;
  }

  .c-column-picker__check {
    flex: 1 1 auto;
    min-width: 0;
    margin-right: var(--space-2);
  }

  @media (forced-colors: active) {
    .c-column-picker__row--dragging {
      outline: var(--bw-hair) dashed CanvasText;
      outline-offset: calc(-1 * var(--bw-hair));
    }

    .c-column-picker__row--drop-before::before,
    .c-column-picker__row--drop-after::after {
      border-top-color: Highlight;
    }
  }
</style>
