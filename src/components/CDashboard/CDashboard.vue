<script setup lang="ts">
  import {
    computed,
    nextTick,
    onBeforeUnmount,
    onBeforeUpdate,
    onMounted,
    onUpdated,
    ref,
    shallowRef,
    useId,
    watch,
  } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { DashboardItem } from '../../types/dashboard';
  import type { Key } from '../../types/key';
  import CResult from '../CResult/CResult.vue';
  import type { DashboardBlockContext } from './context';
  import DashboardBlock from './DashboardBlock';
  import {
    compact,
    heightRange,
    moveItem,
    resizeItem,
    sameLayout,
    stepMove,
    stepResize,
    widthRange,
    type Direction,
  } from './layout';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The number of columns in the grid. When the dashboard is narrower
     * than 640 px, it uses one column instead: the blocks stand one under
     * another in reading order, and each is as tall as its content.
     */
    column?: number;

    /**
     * Lets the user arrange the blocks. A block is dragged by the grip at
     * the top right of its card and resized by its bottom right corner;
     * the other blocks make room, and a block dropped on another trades
     * places with it. On the keyboard, the grip moves the block with the
     * arrow keys and resizes it with Shift and the arrow keys. When off,
     * the blocks stay in place.
     * It has no effect while the blocks stand in one column.
     */
    editable?: boolean;

    /** The title of the result shown when there are no blocks. When not set, the locale's text is used ("No blocks yet" in English). */
    emptyText?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    column: 12,
    editable: false,
    emptyText: undefined,
  });

  /**
   * The blocks: each one's `key`, its place (`x`, `y`) and its size (`w`,
   * `h`) in columns and rows, with optional size limits (`minW`, `maxW`,
   * `minH`, `maxH`). Save the list each time it comes back. It changes
   * when a block is dropped, or moved or resized with a key, never during
   * a drag. Blocks move up as far as they can and never overlap.
   */
  const layout = defineModel<DashboardItem[]>('layout', {
    default: () => [],
  });

  defineSlots<
    {
      /** The content of every block that has no slot of its own. It receives the block's `item`, so the content can be found by `item.key`. */
      item?: (props: { item: DashboardItem }) => unknown;
      /** Replaces the result shown when there are no blocks. Use it for a result with a button that adds a block. */
      empty?: () => unknown;
    } & {
      /**
       * The content of the block with this key: a `CCard` or a
       * `CStatCard`, which shows the grip that drags the block while
       * `editable`. `item` gives the block's place and size as drawn. A
       * `CLineChart` with `fill` grows and shrinks with the block.
       */
      [name: `item-${string}`]: (props: { item: DashboardItem }) => unknown;
    }
  >();

  const locale = useLocale();
  const words = computed(() => locale.value.dashboard);
  const emptyTitle = computed(() => props.emptyText ?? words.value.empty);

  const root = ref<HTMLElement | null>(null);
  const grid = ref<HTMLElement | null>(null);
  const hintId = useId();
  const announcement = ref('');

  // The column count, never below one.
  const columns = computed(() => Math.max(1, Math.round(props.column) || 1));

  // The layout as drawn: inside the grid, every block risen, none on
  // another. The app's list is not rewritten until the user moves a block.
  const shown = computed(() => compact(layout.value, columns.value));

  // ── One column on a narrow dashboard ──

  // The grid's own styles say when it stands in one column (a container
  // query), so the threshold lives in one place.
  const stacked = ref(false);
  let resizeObserver: ResizeObserver | undefined;

  function readStacked(): void {
    stacked.value =
      !!grid.value &&
      getComputedStyle(grid.value).getPropertyValue('--_stacked').trim() ===
        '1';
  }

  onMounted(() => {
    readStacked();

    if (typeof ResizeObserver !== 'undefined' && root.value) {
      resizeObserver = new ResizeObserver(readStacked);
      resizeObserver.observe(root.value);
    }
  });

  // The grid comes and goes with the blocks (an empty dashboard has none).
  watch(grid, () => readStacked(), { flush: 'post' });

  const canEdit = computed(() => props.editable && !stacked.value);

  // ── The drag ──

  interface Drag {
    key: Key;
    mode: 'move' | 'resize';
    /** Where the dragged block is drawn, in px from the grid's corner. */
    rect: { left: number; top: number; width: number; height: number };
    /** The layout it would leave if dropped now. */
    preview: DashboardItem[];
  }

  const drag = shallowRef<Drag | null>(null);

  // The order of the blocks in the page, top to bottom and left to right:
  // the reading order, the Tab order and the one column's order. Kept as
  // it was while a block is dragged: moving its element would end the drag.
  const sortedKeys = computed(() =>
    [...shown.value]
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map((item) => item.key),
  );
  const frozenKeys = shallowRef<Key[] | null>(null);

  const blocks = computed(() => {
    const byKey = new Map(
      (drag.value?.preview ?? shown.value).map((item) => [item.key, item]),
    );

    return (frozenKeys.value ?? sortedKeys.value)
      .map((key) => byKey.get(key))
      .filter((item): item is DashboardItem => item !== undefined);
  });

  const landing = computed(() =>
    drag.value?.preview.find((item) => item.key === drag.value?.key),
  );

  function cellStyle(item: DashboardItem): Record<string, string | number> {
    return {
      '--_col': `${item.x + 1} / span ${item.w}`,
      '--_row': `${item.y + 1} / span ${item.h}`,
    };
  }

  function blockStyle(item: DashboardItem): Record<string, string | number> {
    const rect = drag.value?.key === item.key ? drag.value.rect : undefined;

    return rect
      ? {
          ...cellStyle(item),
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        }
      : cellStyle(item);
  }

  // The block elements, and the placeholder under a dragged block.
  const PLACEHOLDER = Symbol('placeholder');
  const blockEls = new Map<Key | symbol, HTMLElement>();

  // A block held to one size has no corner to resize it by.
  // A pinned block has no grip and no corner.
  const pinned = (key: Key) =>
    shown.value.some((item) => item.key === key && item.static);

  function resizable(item: DashboardItem): boolean {
    if (item.static) {
      return false;
    }

    const [minW, maxW] = widthRange(item, columns.value);
    const [minH, maxH] = heightRange(item);

    return minW < Math.min(maxW, columns.value - item.x) || minH < maxH;
  }

  // ── Names, for the grip and for what is read out ──

  const names = new Map<Key, string | undefined>();

  function nameOf(key: Key): string {
    return (
      names.get(key) ?? words.value.block(sortedKeys.value.indexOf(key) + 1)
    );
  }

  function announce(mode: 'move' | 'resize', key: Key, items: DashboardItem[]) {
    const item = items.find((each) => each.key === key);

    if (!item) {
      return;
    }

    announcement.value =
      mode === 'move'
        ? words.value.moved(nameOf(key), item.x + 1, item.y + 1)
        : words.value.resized(nameOf(key), item.w, item.h);
  }

  // ── Pointer: a mouse, a finger or a pen ──

  // Past this many px a press becomes a drag; less is a click.
  const DRAG_START = 4;
  // How near the edge of the scrolling box the pointer scrolls it, in px.
  const SCROLL_EDGE = 48;

  interface Press {
    key: Key;
    mode: 'move' | 'resize';
    pointerId: number;
    target: HTMLElement;
    grip: HTMLElement | null;
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
    base: DashboardItem[];
    started: boolean;
    // Measured when the drag starts.
    startLeft: number;
    startTop: number;
    left: number;
    top: number;
    width: number;
    height: number;
    colPitch: number;
    rowPitch: number;
    gapX: number;
    gapY: number;
    scroller: Element | null;
  }

  let press: Press | null = null;
  let scrollFrame = 0;

  function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
  }

  function onPointerDown(
    key: Key,
    mode: 'move' | 'resize',
    event: PointerEvent,
  ): void {
    if (!canEdit.value || press || event.button !== 0 || pinned(key)) {
      return;
    }

    const target = event.currentTarget as HTMLElement;
    const grip = (event.target as Element).closest<HTMLElement>(
      '[data-dashboard-grip]',
    );

    // No text selection, and no scroll on a touch screen (`touch-action`).
    event.preventDefault();
    target.setPointerCapture?.(event.pointerId);
    grip?.focus({ preventScroll: true });

    press = {
      key,
      mode,
      pointerId: event.pointerId,
      target,
      grip,
      clientX: event.clientX,
      clientY: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      base: shown.value,
      started: false,
      startLeft: 0,
      startTop: 0,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      colPitch: 1,
      rowPitch: 1,
      gapX: 0,
      gapY: 0,
      scroller: null,
    };

    target.addEventListener('pointermove', onPointerMove);
    target.addEventListener('pointerup', onPointerUp);
    target.addEventListener('pointercancel', onPointerCancel);
    target.addEventListener('lostpointercapture', onPointerCancel);
  }

  function scrollParent(element: Element | null): Element | null {
    for (let el = element?.parentElement; el; el = el.parentElement) {
      const { overflowY } = getComputedStyle(el);

      if (/(auto|scroll|overlay)/.test(overflowY)) {
        return el;
      }
    }

    return document.scrollingElement;
  }

  function startDrag(state: Press): boolean {
    const block = blockEls.get(state.key);
    const item = state.base.find((each) => each.key === state.key);

    if (!grid.value || !block || !item) {
      return false;
    }

    const box = grid.value.getBoundingClientRect();
    const rect = block.getBoundingClientRect();
    const style = getComputedStyle(grid.value);

    state.gapX = parseFloat(style.columnGap) || 0;
    state.gapY = parseFloat(style.rowGap) || 0;
    state.colPitch = (box.width + state.gapX) / columns.value;
    state.rowPitch = (rect.height + state.gapY) / item.h;
    state.left = rect.left - box.left;
    state.top = rect.top - box.top;
    state.width = rect.width;
    state.height = rect.height;
    state.startLeft = state.startX - box.left;
    state.startTop = state.startY - box.top;
    state.scroller = scrollParent(root.value);
    state.started = true;

    frozenKeys.value = sortedKeys.value;
    window.addEventListener('keydown', onDragKeydown, true);
    scrollFrame = requestAnimationFrame(autoScroll);

    return true;
  }

  // Where the pointer is now says where the block is drawn and where it
  // would land.
  function follow(state: Press): void {
    if (!grid.value) {
      return;
    }

    const box = grid.value.getBoundingClientRect();
    const dx = state.clientX - box.left - state.startLeft;
    const dy = state.clientY - box.top - state.startTop;
    const item = state.base.find((each) => each.key === state.key)!;
    const column = columns.value;

    if (state.mode === 'move') {
      const left = clamp(state.left + dx, 0, box.width - state.width);
      const top = Math.max(0, state.top + dy);

      drag.value = {
        key: state.key,
        mode: 'move',
        rect: { left, top, width: state.width, height: state.height },
        preview: moveItem(
          state.base,
          state.key,
          Math.round(left / state.colPitch),
          Math.round(top / state.rowPitch),
          column,
        ),
      };

      return;
    }

    const [minW, maxW] = widthRange(item, column);
    const [minH, maxH] = heightRange(item);
    const mostW = Math.min(maxW, column - item.x);
    const width = clamp(
      state.width + dx,
      minW * state.colPitch - state.gapX,
      mostW * state.colPitch - state.gapX,
    );
    const height = clamp(
      state.height + dy,
      minH * state.rowPitch - state.gapY,
      maxH * state.rowPitch - state.gapY,
    );

    drag.value = {
      key: state.key,
      mode: 'resize',
      rect: { left: state.left, top: state.top, width, height },
      preview: resizeItem(
        state.base,
        state.key,
        clamp(Math.round((width + state.gapX) / state.colPitch), minW, mostW),
        clamp(Math.round((height + state.gapY) / state.rowPitch), minH, maxH),
        column,
      ),
    };
  }

  function onPointerMove(event: PointerEvent): void {
    const state = press;

    if (!state || event.pointerId !== state.pointerId) {
      return;
    }

    state.clientX = event.clientX;
    state.clientY = event.clientY;

    if (!state.started) {
      const moved = Math.hypot(
        event.clientX - state.startX,
        event.clientY - state.startY,
      );

      if (moved < DRAG_START || !startDrag(state)) {
        return;
      }
    }

    follow(state);
  }

  // Near the top or the bottom of the scrolling box, the page scrolls, so a
  // block can be taken past what is in sight.
  function autoScroll(): void {
    const state = press;

    if (!state?.started) {
      return;
    }

    scrollFrame = requestAnimationFrame(autoScroll);

    const scroller = state.scroller;

    if (!scroller) {
      return;
    }

    const whole = scroller === document.scrollingElement;
    const top = whole ? 0 : scroller.getBoundingClientRect().top;
    const bottom = whole
      ? window.innerHeight
      : scroller.getBoundingClientRect().bottom;
    let step = 0;

    if (state.clientY < top + SCROLL_EDGE) {
      step = -(top + SCROLL_EDGE - state.clientY);
    } else if (state.clientY > bottom - SCROLL_EDGE) {
      step = state.clientY - (bottom - SCROLL_EDGE);
    }

    if (step !== 0) {
      const before = scroller.scrollTop;

      scroller.scrollTop += Math.round(step / 4) || Math.sign(step);

      if (scroller.scrollTop !== before) {
        follow(state);
      }
    }
  }

  // A click that ends a drag does not reach what is under it (a card that
  // is a link).
  function swallowClick(): void {
    const stop = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', stop, true));
  }

  function endPress(commit: boolean): void {
    const state = press;

    if (!state) {
      return;
    }

    press = null;
    state.target.removeEventListener('pointermove', onPointerMove);
    state.target.removeEventListener('pointerup', onPointerUp);
    state.target.removeEventListener('pointercancel', onPointerCancel);
    state.target.removeEventListener('lostpointercapture', onPointerCancel);
    window.removeEventListener('keydown', onDragKeydown, true);
    cancelAnimationFrame(scrollFrame);

    if (state.target.hasPointerCapture?.(state.pointerId)) {
      state.target.releasePointerCapture(state.pointerId);
    }

    const dropped = drag.value;

    drag.value = null;
    frozenKeys.value = null;

    if (!state.started || !dropped) {
      return;
    }

    swallowClick();

    if (!commit) {
      announcement.value = words.value.canceled;
    } else if (!sameLayout(dropped.preview, state.base)) {
      layout.value = dropped.preview;
      announce(dropped.mode, dropped.key, dropped.preview);
    }
  }

  function onPointerUp(event: PointerEvent): void {
    if (press && event.pointerId === press.pointerId) {
      endPress(true);
    }
  }

  function onPointerCancel(): void {
    endPress(false);
  }

  // Esc puts the block back where the drag started.
  function onDragKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      endPress(false);
    }
  }

  onBeforeUnmount(() => {
    endPress(false);
    resizeObserver?.disconnect();
  });

  // ── Keyboard: the grip in a block's head ──

  const ARROWS: Record<string, Direction> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
  };

  function onKeydown(key: Key, event: KeyboardEvent): void {
    const direction = ARROWS[event.key];

    if (
      !canEdit.value ||
      pinned(key) ||
      press ||
      !direction ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }

    event.preventDefault();

    const next = (event.shiftKey ? stepResize : stepMove)(
      shown.value,
      key,
      direction,
      columns.value,
    );

    if (!next) {
      return;
    }

    const grip = event.currentTarget as HTMLElement | null;

    layout.value = next;
    announce(event.shiftKey ? 'resize' : 'move', key, next);

    // The block's element may move in the page (the reading order): the
    // focus stays on its grip.
    void nextTick(() => {
      if (grip && document.activeElement !== grip && grip.isConnected) {
        grip.focus();
      }
    });
  }

  // ── Each block's context, for the card in it ──

  const contexts = new Map<Key, DashboardBlockContext>();

  function contextOf(key: Key): DashboardBlockContext {
    let context = contexts.get(key);

    if (!context) {
      context = {
        editable: computed(() => canEdit.value && !pinned(key)),
        hintId,
        handleLabel: (name) => words.value.move(name ?? nameOf(key)),
        setName: (name) => names.set(key, name),
        onPointerDown: (event) => onPointerDown(key, 'move', event),
        onKeydown: (event) => onKeydown(key, event),
      };
      contexts.set(key, context);
    }

    return context;
  }

  // A block taken out of the layout takes its context and name with it.
  watch(
    () => layout.value.map((item) => item.key),
    (keys) => {
      const kept = new Set(keys);

      for (const key of contexts.keys()) {
        if (!kept.has(key)) {
          contexts.delete(key);
          names.delete(key);
        }
      }
    },
  );

  // ── Blocks slide to their new places ──

  let firstRects = new Map<Key | symbol, DOMRect>();
  let drawnCells = new Map<Key | symbol, string>();

  function setEl(key: Key | symbol, el: unknown): void {
    if (el instanceof HTMLElement) {
      blockEls.set(key, el);
    } else {
      blockEls.delete(key);
    }
  }

  function reducedMotion(): boolean {
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function cellsNow(): Map<Key | symbol, string> {
    const cells = new Map<Key | symbol, string>();

    for (const item of blocks.value) {
      const dragged = drag.value?.key === item.key ? ':dragged' : '';

      cells.set(item.key, `${item.x},${item.y},${item.w},${item.h}${dragged}`);
    }

    if (landing.value) {
      const { x, y, w, h } = landing.value;

      cells.set(PLACEHOLDER, `${x},${y},${w},${h}`);
    }

    return cells;
  }

  onBeforeUpdate(() => {
    firstRects = new Map();

    if (reducedMotion()) {
      return;
    }

    for (const [key, el] of blockEls) {
      firstRects.set(key, el.getBoundingClientRect());
    }
  });

  onUpdated(() => {
    const cells = cellsNow();
    const moved: [HTMLElement, DOMRect][] = [];

    for (const [key, cell] of cells) {
      const el = blockEls.get(key);
      const first = firstRects.get(key);

      // The dragged block follows the pointer, not a cell.
      if (
        !el ||
        !first ||
        drawnCells.get(key) === cell ||
        cell.endsWith(':dragged') ||
        (key === PLACEHOLDER && !drawnCells.has(key))
      ) {
        continue;
      }

      el.style.transition = 'none';
      el.style.transform = '';
      moved.push([el, first]);
    }

    drawnCells = cells;

    const slides = moved.map(([el, first]) => {
      const last = el.getBoundingClientRect();

      return [el, first.left - last.left, first.top - last.top] as const;
    });

    for (const [el, dx, dy] of slides) {
      if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      }
    }

    // One reflow, then every block slides home together.
    void root.value?.offsetWidth;

    for (const [el] of slides) {
      el.style.transition = '';
      el.style.transform = '';
    }
  });

  onMounted(() => {
    drawnCells = cellsNow();
  });
</script>

<template>
  <div
    ref="root"
    class="c-dashboard"
    :class="{
      'c-dashboard--editable': canEdit,
      'c-dashboard--dragging': drag !== null,
    }"
  >
    <div
      v-if="blocks.length === 0"
      class="c-dashboard__empty"
    >
      <slot name="empty">
        <CResult
          size="sm"
          icon="grid"
          :title="emptyTitle"
        />
      </slot>
    </div>

    <div
      v-else
      ref="grid"
      class="c-dashboard__grid"
      :style="{ '--_columns': columns }"
    >
      <div
        v-if="landing"
        :ref="(el) => setEl(PLACEHOLDER, el)"
        class="c-dashboard__placeholder"
        :style="cellStyle(landing)"
        aria-hidden="true"
      ></div>

      <div
        v-for="item in blocks"
        :key="item.key"
        :ref="(el) => setEl(item.key, el)"
        class="c-dashboard__block"
        :class="{
          'c-dashboard__block--dragged': drag?.key === item.key,
        }"
        :style="blockStyle(item)"
      >
        <DashboardBlock :context="contextOf(item.key)">
          <slot
            :name="`item-${item.key}`"
            :item="item"
          >
            <slot
              name="item"
              :item="item"
            ></slot>
          </slot>
        </DashboardBlock>

        <!-- The resize corner, for a pointer; the keyboard resizes with
             Shift and the arrows on the grip. -->
        <span
          v-if="canEdit && resizable(item)"
          class="c-dashboard__corner"
          aria-hidden="true"
          @pointerdown="onPointerDown(item.key, 'resize', $event)"
        ></span>
      </div>
    </div>

    <span
      v-if="canEdit"
      :id="hintId"
      class="c-visually-hidden"
      >{{ words.hint }}</span
    >
    <span
      class="c-visually-hidden"
      aria-live="polite"
      >{{ announcement }}</span
    >
  </div>
</template>

<style scoped>
  .c-dashboard {
    container: c-dashboard / inline-size;
    min-width: 0;
  }

  .c-dashboard__grid {
    /* Read by the component: 1 while the blocks stand in one column. */
    --_stacked: 0;

    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--_columns), minmax(0, 1fr));
    grid-auto-rows: var(--dsh-row-h);
    gap: var(--dsh-gap);
  }

  /* While a block is dragged, the columns it snaps to show faintly. */
  .c-dashboard--dragging .c-dashboard__grid {
    background-image: linear-gradient(
      to right,
      var(--dsh-guide) 0 calc(100% - var(--dsh-gap)),
      transparent 0
    );
    background-size: calc((100% + var(--dsh-gap)) / var(--_columns)) 100%;
    border-radius: var(--dsh-radius);
  }

  .c-dashboard__block {
    position: relative;
    display: flex;
    flex-direction: column;
    grid-column: var(--_col);
    grid-row: var(--_row);
    min-width: 0;
    min-height: 0;
    border-radius: var(--dsh-radius);
    transition: transform var(--dur-slow) var(--ease-precise);
  }

  /* The card fills its block: a taller block, a taller card. */
  .c-dashboard__block > :slotted(*) {
    flex: 1 1 auto;
    min-height: 0;
  }

  /* The dragged block leaves the grid and follows the pointer, lifted. */
  .c-dashboard__block--dragged {
    position: absolute;
    z-index: 2;
    grid-area: auto;
    box-shadow: var(--dsh-dragged-shadow);
    transition: none;
  }

  /* Where the dragged block lands. */
  .c-dashboard__placeholder {
    box-sizing: border-box;
    grid-column: var(--_col);
    grid-row: var(--_row);
    background: var(--dsh-placeholder-bg);
    border: var(--dsh-placeholder-frame);
    border-radius: var(--dsh-radius);
    transition: transform var(--dur-slow) var(--ease-precise);
  }

  /* The resize corner: a press area as big as a fingertip needs, a small
     angle drawn in it. */
  .c-dashboard__corner {
    position: absolute;
    right: 0;
    bottom: 0;
    z-index: 1;
    width: var(--target-min);
    height: var(--target-min);
    cursor: nwse-resize;
    touch-action: none;
  }

  .c-dashboard__corner::after {
    position: absolute;
    right: var(--dsh-corner-inset);
    bottom: var(--dsh-corner-inset);
    width: var(--dsh-corner-size);
    height: var(--dsh-corner-size);
    content: '';
    border-right: var(--bw-base) solid var(--dsh-corner-fg);
    border-bottom: var(--bw-base) solid var(--dsh-corner-fg);
    border-bottom-right-radius: var(--radius-1);
    transition: border-color var(--dur-base) var(--ease-precise);
  }

  .c-dashboard__corner:hover::after,
  .c-dashboard__block--dragged .c-dashboard__corner::after {
    border-color: var(--dsh-corner-fg-active);
  }

  .c-dashboard__empty {
    display: flex;
    justify-content: center;
  }

  /* A narrow dashboard: one column, the blocks in reading order, each as
     tall as its content. */
  @container c-dashboard (max-width: 639px) {
    .c-dashboard__grid {
      --_stacked: 1;

      grid-template-columns: minmax(0, 1fr);
      grid-auto-rows: auto;
    }

    .c-dashboard__block {
      grid-column: 1 / -1;
      grid-row: auto;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .c-dashboard__block,
    .c-dashboard__placeholder {
      transition: none;
    }
  }

  @media (forced-colors: active) {
    .c-dashboard__placeholder {
      border-color: CanvasText;
    }

    .c-dashboard__corner::after {
      border-color: CanvasText;
    }

    .c-dashboard--dragging .c-dashboard__grid {
      background-image: none;
    }
  }
</style>
