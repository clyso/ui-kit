import {
  computed,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  type ComputedRef,
  type Ref,
} from 'vue';
import { useDensity } from './useDensity';

export interface VirtualListOptions {
  /** How many items the list holds. */
  count: () => number;
  /**
   * One item's height in pixels, every item the same; 0 until measured.
   * Left out, the list measures its items itself, in `content`.
   */
  itemHeight?: () => number;
  /**
   * Room above the first item inside the scrolling box: a sticky header.
   * Left out with `content`, measured from the first item drawn.
   */
  offset?: () => number;
  /** Items drawn past each edge of the box, so a fast scroll shows no gap. */
  overscan?: number;
  /** Items drawn while the height is unknown, to measure one of them. */
  initial?: number;
  /** Off, every item is drawn. */
  enabled?: () => boolean;
  /**
   * The element the items are drawn in, each carrying its place in the
   * list as `data-index`: the list measures their height itself, each
   * kind from the first one drawn and again when the density changes.
   */
  content?: Ref<HTMLElement | null | undefined>;
  /**
   * An item's kind, for a list whose items are of more than one height (a
   * group's heading among options): each kind is measured once. `''` is
   * the usual item, whose height stands in for a kind not measured yet.
   * Left out, every item is of that kind.
   */
  kindOf?: (index: number) => string;
  /**
   * Items drawn wherever the scroll is, in their place: the one holding the
   * focus, the one a screen reader is told is active.
   */
  keep?: () => readonly number[];
}

/** An item drawn, and the room above it of the items not drawn. */
export interface VirtualItem {
  index: number;
  /** Pixels between it and the item drawn before it (or the list's top). */
  space: number;
}

export interface VirtualList {
  /** The first item in or near sight. */
  start: ComputedRef<number>;
  /** One past the last item in or near sight. */
  end: ComputedRef<number>;
  /** The height of the items above the first one drawn, in pixels: a spacer's. */
  before: ComputedRef<number>;
  /** The height of the items below the last one drawn, in pixels. */
  after: ComputedRef<number>;
  /** The items drawn, in order: those in or near sight, and those kept. */
  items: ComputedRef<VirtualItem[]>;
}

/**
 * Draws only the items of a long list that are in sight in its scrolling
 * box, and a few past each edge; spacers of `before` and `after` pixels
 * (and each item's `space`) keep the box's scroll as long as the whole
 * list. Items are `itemHeight` tall, or measured by kind. Follows the box's
 * scroll and its size, and turns off the box's scroll anchoring while on:
 * a height measured or given anew (a new density) keeps the first item in
 * sight in its place.
 */
export function useVirtualList(
  scroller: Ref<HTMLElement | null | undefined>,
  options: VirtualListOptions,
): VirtualList {
  const overscan = options.overscan ?? 8;
  const initial = options.initial ?? 30;
  const enabled = () => options.enabled?.() ?? true;
  const kindOf = options.kindOf ?? (() => '');

  const scrollTop = ref(0);
  const viewHeight = ref(0);

  // Measured: each kind's height, and the room above the first item.
  const heights = shallowRef<ReadonlyMap<string, number>>(new Map());
  const measuredOffset = ref(0);
  // The kinds measured at the density in effect.
  const fresh = new Set<string>();
  let offsetKnown = false;

  function read(): void {
    const box = scroller.value;

    if (box) {
      scrollTop.value = box.scrollTop;
      viewHeight.value = box.clientHeight;
    }
  }

  // The height of an item of a kind not measured yet, and of every item
  // of a list of one kind.
  const unit = (): number =>
    options.itemHeight?.() ??
    heights.value.get('') ??
    heights.value.values().next().value ??
    0;
  const offset = (): number =>
    options.offset?.() ?? (options.content ? measuredOffset.value : 0);
  const measured = () => enabled() && unit() > 0;

  // Each item's top, and the list's height last, where heights differ.
  const tops = computed(() => {
    if (!options.kindOf || !measured()) {
      return null;
    }

    const count = options.count();
    const known = heights.value;
    const guess = unit();
    const list = new Float64Array(count + 1);

    for (let index = 0; index < count; index++) {
      list[index + 1] = list[index]! + (known.get(kindOf(index)) ?? guess);
    }

    return list;
  });

  function topOf(index: number): number {
    const list = tops.value;

    return list
      ? list[Math.min(Math.max(0, index), list.length - 1)]!
      : index * unit();
  }

  // The first item whose top is past `y` (the bottom edge rounded up), or
  // the last whose top is at or before it.
  function search(list: Float64Array, y: number, up: boolean): number {
    let low = 0;
    let high = list.length - 1;

    while (low < high) {
      const middle = (low + high + (up ? 0 : 1)) >> 1;

      if (up ? list[middle]! < y : list[middle]! <= y) {
        low = up ? middle + 1 : middle;
      } else {
        high = up ? middle : middle - 1;
      }
    }

    return low;
  }

  // Rounded to whole items, so a scroll within one item changes nothing
  // and draws nothing.
  const range = computed(() => {
    const count = options.count();

    if (!enabled()) {
      return { start: 0, end: count };
    }

    if (!measured()) {
      return { start: 0, end: Math.min(count, initial) };
    }

    const top = scrollTop.value - offset();
    const bottom = top + viewHeight.value;
    const list = tops.value;
    const height = unit();
    const first =
      (list ? search(list, top, false) : Math.floor(top / height)) - overscan;
    const last =
      (list ? search(list, bottom, true) : Math.ceil(bottom / height)) +
      overscan;
    const start = Math.min(Math.max(0, first), count);

    return { start, end: Math.min(Math.max(start, last), count) };
  });

  const start = computed(() => range.value.start);
  const end = computed(() => range.value.end);

  // From `start` and `end`, not the range: a scroll within one item
  // draws nothing.
  const items = computed<VirtualItem[]>(() => {
    const from = start.value;
    const to = end.value;
    const count = options.count();
    const kept = enabled()
      ? [...new Set(options.keep?.() ?? [])]
          .filter(
            (index) =>
              Number.isInteger(index) &&
              index >= 0 &&
              index < count &&
              (index < from || index >= to),
          )
          .sort((a, b) => a - b)
      : [];
    const indexes = [
      ...kept.filter((index) => index < from),
      ...Array.from({ length: to - from }, (_, at) => from + at),
      ...kept.filter((index) => index >= to),
    ];
    const known = measured();
    let reached = 0;

    return indexes.map((index) => {
      const space = known ? topOf(index) - reached : 0;

      reached = known ? topOf(index + 1) : 0;

      return { index, space };
    });
  });

  const before = computed(() =>
    measured() ? (items.value[0]?.space ?? topOf(start.value)) : 0,
  );
  const after = computed(() => {
    if (!measured()) {
      return 0;
    }

    const last = items.value.at(-1);

    return topOf(options.count()) - topOf(last ? last.index + 1 : end.value);
  });

  // ── Keeping the place ──

  // The first item in sight, and its top, by the heights in effect: what
  // stays in place when they change.
  interface Anchor {
    index: number;
    top: number;
  }

  function anchorOf(): Anchor {
    const y = scrollTop.value - offset();
    const list = tops.value;
    const index = Math.max(
      0,
      list ? search(list, y, false) : Math.floor(y / unit()),
    );

    return { index, top: offset() + topOf(index) };
  }

  // Scrolls by as much as the anchor moved, as the browser's anchoring
  // would. A list at its very top stays there: a header or padding grown
  // with the density is not scrolled out of sight.
  function keep(anchor: Anchor): void {
    const box = scroller.value;
    const moved = offset() + topOf(anchor.index) - anchor.top;

    if (box && scrollTop.value > 0 && Math.abs(moved) > 0.5) {
      box.scrollTop = scrollTop.value + moved;
      read();
    }
  }

  // Heights given (`itemHeight`, `offset`) change with a new density: the
  // first item in sight keeps its place, as when the list measures them.
  if (options.itemHeight) {
    watch(
      [unit, offset],
      ([height], [wasHeight, wasTop]) => {
        if (!enabled() || !height || !wasHeight) {
          return;
        }

        const index = Math.max(
          0,
          Math.floor((scrollTop.value - wasTop) / wasHeight),
        );

        keep({ index, top: wasTop + index * wasHeight });
      },
      { flush: 'post' },
    );
  }

  // ── Measuring ──

  function element(index: number): HTMLElement | null {
    return (
      options.content?.value?.querySelector<HTMLElement>(
        `[data-index="${index}"]`,
      ) ?? null
    );
  }

  // Reads the height of each kind drawn but not measured at this density,
  // and the room above the first item; then keeps the first item in sight
  // where it was, as the browser's anchoring would.
  function measure(): void {
    const box = scroller.value;

    if (!options.content || !enabled() || !box) {
      return;
    }

    const found = new Map<string, number>();

    for (const { index } of items.value) {
      const kind = kindOf(index);

      if (!fresh.has(kind) && !found.has(kind)) {
        const height = element(index)?.getBoundingClientRect().height ?? 0;

        if (height > 0) {
          found.set(kind, height);
        }
      }
    }

    const first = items.value[0];
    const firstElement = first ? element(first.index) : null;

    if (found.size === 0 && (offsetKnown || !firstElement)) {
      return;
    }

    const wasMeasured = measured();
    const anchor = wasMeasured ? anchorOf() : null;
    // Where the first item drawn stands, by the spacers drawn now.
    const firstTop = wasMeasured && first ? topOf(first.index) : 0;

    if (found.size > 0) {
      const next = new Map(heights.value);

      for (const [kind, height] of found) {
        next.set(kind, height);
        fresh.add(kind);
      }

      heights.value = next;
    }

    // What stands above the first item drawn, past the spacers before it,
    // is the offset.
    if (!options.offset && first && firstElement) {
      const boxTop = box.getBoundingClientRect().top + box.clientTop;

      measuredOffset.value =
        firstElement.getBoundingClientRect().top -
        boxTop +
        box.scrollTop -
        firstTop;
      offsetKnown = true;
    }

    if (anchor && measured()) {
      keep(anchor);
    }
  }

  // A new density changes every height: each kind is read again as it is
  // drawn, the first item in sight staying in place.
  if (options.content) {
    const { density } = useDensity();

    watch(
      density,
      () => {
        fresh.clear();
        offsetKnown = false;
        measure();
      },
      { flush: 'post' },
    );

    watch(() => (enabled() ? items.value : null), measure, { flush: 'post' });
  }

  // jsdom and old browsers have no ResizeObserver: the scroll still counts.
  const observer =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          read();
          measure();
        });

  watch(
    scroller,
    (box, old) => {
      old?.removeEventListener('scroll', read);
      observer?.disconnect();

      if (box) {
        box.addEventListener('scroll', read, { passive: true });
        observer?.observe(box);
        read();
        measure();
      }
    },
    { immediate: true, flush: 'post' },
  );

  // The browser would keep the drawn items in place as the spacer above
  // them grows, moving the scroll on its own, again and again.
  watch(
    [scroller, enabled],
    ([box, on], old) => {
      const [was] = old ?? [];

      if (was && was !== box) {
        was.style.overflowAnchor = '';
      }

      if (box) {
        box.style.overflowAnchor = on ? 'none' : '';
      }
    },
    { immediate: true, flush: 'post' },
  );

  onBeforeUnmount(() => {
    scroller.value?.removeEventListener('scroll', read);
    observer?.disconnect();
  });

  return { start, end, before, after, items };
}
