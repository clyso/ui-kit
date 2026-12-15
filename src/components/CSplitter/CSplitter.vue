<script setup lang="ts">
  import {
    computed,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    shallowRef,
  } from 'vue';
  import type { CSSProperties, HTMLAttributes } from 'vue';
  import { useLocale } from '../../i18n/useLocale';
  import type { StackDirection } from '../../types/stack';
  import type {
    SplitterCollapseType,
    SplitterSize,
  } from '../../types/splitter';
  import {
    SPLITTER_KEY,
    type SplitterBarState,
    type SplitterPanelEntry,
  } from './context';
  import {
    barRange,
    boundsOf,
    foldActions,
    foldBar,
    isFolded as foldedAt,
    isPercent,
    moveBar,
    resolveSizes,
    toPixels,
  } from './layout';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * How the panels are arranged. `horizontal` (the default) puts them side
     * by side, with upright bars between them. `vertical` puts them one above
     * the other.
     */
    direction?: StackDirection;

    /**
     * The accessible name of the bars, read by screen readers. When left out,
     * the locale's text is used ("Resize panels" in English).
     */
    resizeLabel?: string;

    /**
     * The accessible name of the button on a bar that folds the panel beside
     * it. When left out, the locale's text is used ("Collapse panel" in
     * English).
     */
    collapseLabel?: string;

    /**
     * The accessible name of the button on a bar that opens a folded panel
     * again. When left out, the locale's text is used ("Expand panel" in
     * English).
     */
    expandLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    direction: 'horizontal',
    resizeLabel: undefined,
    collapseLabel: undefined,
    expandLabel: undefined,
  });

  const emit = defineEmits<{
    /** Fires when the user presses a bar to drag it. A key press or a double-click that moves a bar fires it too, followed at once by `resize` and `resize-end`. `index` is the bar's position (0 is the bar between the first two panels); `sizes` lists every panel's size in pixels. */
    'resize-start': [index: number, sizes: number[]];
    /** Fires each time a bar moves. `index` is the bar's position; `sizes` lists every panel's new size in pixels. */
    resize: [index: number, sizes: number[]];
    /** Fires when the user lets go of a bar, and after a key press or a double-click moves one. `index` is the bar's position; `sizes` lists every panel's size in pixels. This is the event to save the sizes on. */
    'resize-end': [index: number, sizes: number[]];
    /** Fires when a panel folds or opens again, from a button on a bar or from Enter on a focused bar. `index` is the bar's position. `type` is the way the bar moved: `start` folds the panel before the bar or opens the folded panel after it; `end` does the opposite. `sizes` lists every panel's size in pixels. */
    collapse: [index: number, type: SplitterCollapseType, sizes: number[]];
  }>();

  defineSlots<{
    /** The panels, as `CSplitterPanel` components. */
    default?: () => unknown;
  }>();

  const locale = useLocale();
  const words = computed(() => ({
    resize: props.resizeLabel ?? locale.value.splitter.resize,
    collapse: props.collapseLabel ?? locale.value.splitter.collapse,
    expand: props.expandLabel ?? locale.value.splitter.expand,
  }));

  const root = ref<HTMLElement>();
  const panels = shallowRef<SplitterPanelEntry[]>([]);
  const resizing = ref<number>();
  // The splitter's length along its panels, in pixels. Measured, so
  // unknown on the server: the panels are laid out by CSS until then.
  const whole = ref<number>();
  const horizontal = computed(() => props.direction !== 'vertical');

  const specs = computed(() =>
    panels.value.map((panel) => ({
      size: panel.size(),
      min: panel.min(),
      max: panel.max(),
      collapsible: panel.collapsible(),
    })),
  );
  const collapsible = computed(() =>
    specs.value.map((spec) => spec.collapsible),
  );
  const bounds = computed(() =>
    specs.value.map((spec) => boundsOf(spec, whole.value ?? 0)),
  );
  const sizes = computed(() =>
    whole.value === undefined
      ? undefined
      : resolveSizes(whole.value, specs.value),
  );

  function measure(): void {
    const rect = root.value?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    const length = horizontal.value ? rect.width : rect.height;

    // Hidden (`display: none`): keep the last layout.
    if (length > 0 && length !== whole.value) {
      whole.value = length;
    }
  }

  let observer: ResizeObserver | undefined;

  onMounted(() => {
    measure();

    if (typeof ResizeObserver !== 'undefined' && root.value) {
      observer = new ResizeObserver(measure);
      observer.observe(root.value);
    }
  });

  onBeforeUnmount(() => observer?.disconnect());

  // ── Panels ──

  function sort(): void {
    panels.value = [...panels.value].sort((a, b) => {
      const first = a.element.value;
      const second = b.element.value;

      if (!first || !second) {
        return 0;
      }

      return first.compareDocumentPosition(second) &
        Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1;
    });
  }

  function cssLength(value: SplitterSize | undefined): string | undefined {
    return typeof value === 'number' ? `${value}px` : value;
  }

  function panelStyle(panel: SplitterPanelEntry): CSSProperties {
    const index = panels.value.indexOf(panel);
    const size = sizes.value?.[index];

    if (size !== undefined) {
      return { flex: `0 0 ${size}px` };
    }

    // Before it is measured: the sizes given, the others sharing the rest.
    const wanted = panel.size();
    const [min, max] = horizontal.value
      ? ['minWidth', 'maxWidth']
      : ['minHeight', 'maxHeight'];

    return {
      flex: wanted === undefined ? '1 1 0' : `0 1 ${cssLength(wanted)}`,
      [min]: cssLength(panel.min()),
      [max]: cssLength(panel.max()),
    };
  }

  function isFolded(panel: SplitterPanelEntry): boolean {
    const index = panels.value.indexOf(panel);

    if (sizes.value) {
      return foldedAt(sizes.value, index, collapsible.value);
    }

    return panel.collapsible() && toPixels(panel.size(), 0) === 0;
  }

  function percent(size: number): number {
    return whole.value ? Math.round((size / whole.value) * 100) : 0;
  }

  function bar(index: number): SplitterBarState {
    const before = panels.value[index];
    const after = panels.value[index + 1];
    const draggable = Boolean(before?.resizable() && after?.resizable());
    const foldable = Boolean(before?.collapsible() || after?.collapsible());
    const state: SplitterBarState = {
      draggable,
      focusable: draggable || foldable,
      controls: before?.id.value ?? '',
      folded: false,
    };

    if (sizes.value && before && after) {
      const range = barRange(
        sizes.value,
        index,
        bounds.value,
        collapsible.value,
      );
      const actions = foldActions(sizes.value, index, collapsible.value);

      state.now = percent(sizes.value[index]!);
      state.min = percent(range.min);
      state.max = percent(range.max);
      state.start = actions.start;
      state.end = actions.end;
      state.folded =
        foldedAt(sizes.value, index, collapsible.value) ||
        foldedAt(sizes.value, index + 1, collapsible.value);

      const ahead = sizes.value
        .slice(0, index + 1)
        .reduce((sum, size) => sum + size, 0);

      state.edge =
        ahead < 0.5
          ? 'start'
          : (whole.value ?? 0) - ahead < 0.5
            ? 'end'
            : undefined;
    }

    return state;
  }

  // ── Moving the bars ──

  function rounded(list: number[]): number[] {
    return list.map((size) => Math.round(size));
  }

  // A size in pixels, written in the unit the panel was given: a share for
  // one in percent or with no size, pixels for one in pixels.
  function written(
    size: number,
    wanted: SplitterSize | undefined,
  ): SplitterSize {
    if (wanted === undefined || isPercent(wanted)) {
      const share = whole.value ? (size / whole.value) * 100 : 0;

      return `${Math.round(share * 100) / 100}%`;
    }

    return typeof wanted === 'string'
      ? `${Math.round(size)}px`
      : Math.round(size);
  }

  /**
   * Gives each panel its new size. A panel with no size keeps none while
   * its share stays; one given a size the splitter could not keep (past its
   * bounds, or sizes that did not add up) takes the size it is drawn at, so
   * the next move starts from what is on screen.
   */
  function commit(next: number[], base: number[]): void {
    const now = sizes.value ?? base;

    panels.value.forEach((panel, index) => {
      const target = next[index]!;
      const wanted = panel.size();
      const unchanged =
        wanted === undefined
          ? Math.abs(target - now[index]!) < 0.5
          : Math.abs((toPixels(wanted, whole.value ?? 0) ?? 0) - target) < 0.5;

      if (unchanged) {
        return;
      }

      if (panel.collapsible() && base[index]! >= 0.5 && target < 0.5) {
        panel.restore = base[index];
      }

      panel.setSize(written(target, wanted));
    });
  }

  let drag:
    | {
        index: number;
        start: number[];
        last: number[];
        flip: boolean;
      }
    | undefined;

  function isRtl(): boolean {
    return (
      horizontal.value &&
      !!root.value &&
      getComputedStyle(root.value).direction === 'rtl'
    );
  }

  function onBarDragStart(index: number): void {
    if (!bar(index).draggable) {
      return;
    }

    measure();

    const start = sizes.value;

    if (!start) {
      return;
    }

    drag = { index, start, last: start, flip: isRtl() };
    resizing.value = index;
    emit('resize-start', index, rounded(start));
  }

  function onBarDrag(index: number, delta: number): void {
    if (drag?.index !== index) {
      return;
    }

    const next = moveBar(
      drag.start,
      index,
      drag.flip ? -delta : delta,
      bounds.value,
      collapsible.value,
    );

    if (next.every((size, at) => Math.abs(size - drag!.last[at]!) < 0.5)) {
      return;
    }

    commit(next, drag.start);
    drag.last = next;
    emit('resize', index, rounded(next));
  }

  function onBarDragEnd(): void {
    if (!drag) {
      return;
    }

    const { index, last } = drag;

    drag = undefined;
    resizing.value = undefined;
    emit('resize-end', index, rounded(last));
  }

  // Enter: the folded panel beside the bar opens again, or else the one
  // before it folds, or else the one after it.
  function foldWay(index: number): SplitterCollapseType | undefined {
    if (!sizes.value) {
      return undefined;
    }

    if (foldedAt(sizes.value, index, collapsible.value)) {
      return 'end';
    }

    if (foldedAt(sizes.value, index + 1, collapsible.value)) {
      return 'start';
    }

    if (collapsible.value[index]) {
      return 'start';
    }

    return collapsible.value[index + 1] ? 'end' : undefined;
  }

  function fold(index: number, towards: SplitterCollapseType): void {
    measure();

    const start = sizes.value;

    if (!start) {
      return;
    }

    const next = foldBar(
      start,
      index,
      towards,
      bounds.value,
      collapsible.value,
      (panel) => panels.value[panel]?.restore,
    );

    if (next.every((size, at) => Math.abs(size - start[at]!) < 0.5)) {
      return;
    }

    commit(next, start);
    emit('collapse', index, towards, rounded(next));
  }

  // A move from a key or a double-click: the three resize events at once.
  function moveTo(index: number, next: number[], start: number[]): void {
    if (next.every((size, at) => Math.abs(size - start[at]!) < 0.5)) {
      return;
    }

    emit('resize-start', index, rounded(start));
    commit(next, start);
    emit('resize', index, rounded(next));
    emit('resize-end', index, rounded(next));
  }

  // A double-click: the two panels beside the bar go back to the sizes
  // they were given when they were created, sharing the room they have
  // now as they shared it then. The other panels stay.
  function onBarDblclick(index: number): void {
    if (!bar(index).draggable) {
      return;
    }

    measure();

    const start = sizes.value;

    if (!start || !whole.value) {
      return;
    }

    const first = resolveSizes(
      whole.value,
      panels.value.map((panel, at) => ({
        ...specs.value[at],
        size: panel.initial,
      })),
    );
    const pair = start[index]! + start[index + 1]!;
    const firstPair = first[index]! + first[index + 1]!;
    const wanted =
      firstPair > 0 ? (pair * first[index]!) / firstPair : pair / 2;

    moveTo(
      index,
      moveBar(
        start,
        index,
        wanted - start[index]!,
        bounds.value,
        collapsible.value,
      ),
      start,
    );
  }

  function onBarKeydown(index: number, event: KeyboardEvent): void {
    if (event.key !== 'Enter') {
      return;
    }

    const way = foldWay(index);

    if (way) {
      event.preventDefault();
      fold(index, way);
    }
  }

  // The arrow keys move the bar by a step, the way the arrow points, in a
  // right-to-left page too; Home and End (`-Infinity`, `Infinity`) take
  // the panel before it to its smallest and its largest, as on a window
  // splitter. The keys never fold a panel: Enter does.
  function onBarStep(index: number, delta: number): void {
    if (!bar(index).draggable) {
      return;
    }

    measure();

    const start = sizes.value;

    if (!start) {
      return;
    }

    moveTo(
      index,
      moveBar(
        start,
        index,
        Number.isFinite(delta) && isRtl() ? -delta : delta,
        bounds.value,
        start.map(() => false),
      ),
      start,
    );
  }

  provide(SPLITTER_KEY, {
    direction: computed(() => props.direction),
    words,
    resizing,
    register(panel) {
      panels.value = [...panels.value, panel];
    },
    unregister(panel) {
      panels.value = panels.value.filter((each) => each !== panel);
    },
    sort,
    indexOf: (panel) => panels.value.indexOf(panel),
    count: computed(() => panels.value.length),
    panelStyle,
    isFolded,
    bar,
    onBarDragStart,
    onBarDrag,
    onBarDragEnd,
    onBarStep,
    onBarKeydown,
    onBarDblclick,
    fold,
  });
</script>

<template>
  <div
    ref="root"
    class="c-splitter"
    :class="[
      `c-splitter--${horizontal ? 'horizontal' : 'vertical'}`,
      { 'c-splitter--resizing': resizing !== undefined },
    ]"
  >
    <slot></slot>
  </div>
</template>

<style scoped>
  /* It fills the box the app gives it: give that box a height. */
  .c-splitter {
    display: flex;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
  }

  .c-splitter--vertical {
    flex-direction: column;
  }

  /* While a bar is dragged, wherever the pointer goes: the cursor stays,
     and no text is selected. */
  .c-splitter--resizing,
  .c-splitter--resizing :deep(*) {
    user-select: none;
  }

  .c-splitter--horizontal.c-splitter--resizing,
  .c-splitter--horizontal.c-splitter--resizing :deep(*) {
    cursor: col-resize;
  }

  .c-splitter--vertical.c-splitter--resizing,
  .c-splitter--vertical.c-splitter--resizing :deep(*) {
    cursor: row-resize;
  }
</style>
