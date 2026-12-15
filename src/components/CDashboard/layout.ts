import type { DashboardItem } from '../../types/dashboard';
import type { Key } from '../../types/key';

// The layout's arithmetic, kept apart from the component so it can be
// tested on its own: where each block lands, what makes room for what.
// Blocks fall upward (vertical compaction) and never overlap.

/** Which way an arrow key moves or resizes a block. */
export type Direction = 'left' | 'right' | 'up' | 'down';

/** Whether two blocks share a cell. A block never collides with itself. */
export function collides(a: DashboardItem, b: DashboardItem): boolean {
  return (
    a.key !== b.key &&
    a.x < b.x + b.w &&
    b.x < a.x + a.w &&
    a.y < b.y + b.h &&
    b.y < a.y + a.h
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** A whole number, or `fallback` for what is not a number at all. */
function whole(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.round(value) : fallback;
}

/** The narrowest and widest a block may be, in a grid of `column` columns. */
export function widthRange(
  item: DashboardItem,
  column: number,
): [number, number] {
  const max = clamp(whole(item.maxW ?? column, column), 1, column);
  const min = clamp(whole(item.minW ?? 1, 1), 1, max);

  return [min, max];
}

/** The shortest and tallest a block may be. */
export function heightRange(item: DashboardItem): [number, number] {
  const max = Math.max(1, item.maxH === undefined ? Infinity : item.maxH);
  const min = clamp(whole(item.minH ?? 1, 1), 1, max);

  return [min, Number.isFinite(max) ? Math.round(max) : Infinity];
}

/**
 * The block within its own limits and inside the grid: whole numbers, a
 * size between its `min` and `max`, never wider than the grid, never past
 * its right edge. A `y` that is not a number (`Infinity`) puts it at the
 * bottom.
 */
export function fit(item: DashboardItem, column: number): DashboardItem {
  const [minW, maxW] = widthRange(item, column);
  const [minH, maxH] = heightRange(item);
  const w = clamp(whole(item.w, minW), minW, maxW);
  const h = clamp(whole(item.h, minH), minH, maxH);

  return {
    ...item,
    w,
    h,
    x: clamp(whole(item.x, 0), 0, column - w),
    y: Math.max(0, whole(item.y, Number.MAX_SAFE_INTEGER)),
  };
}

/**
 * The block being moved or resized, and which of its edges decides where
 * it goes among the others: its top when it goes up or grows, its bottom
 * when it goes down.
 */
export interface Lead {
  key: Key;
  edge: 'top' | 'bottom';
}

// Under a whole row: an edge exactly on another block's middle has not
// passed it.
const NOT_PAST = 0.001;

/**
 * Every block raised as far as it goes, none overlapping, the list in its
 * own order. Pinned (`static`) blocks stay where they are and the others
 * go around them. The rest are placed top first, by the middle of their
 * height; the `lead` block by its leading edge, so a block dragged until
 * that edge passes the middle of another goes to the other block's other
 * side.
 */
export function compact(
  items: readonly DashboardItem[],
  column: number,
  lead?: Lead,
): DashboardItem[] {
  const fitted = items.map((item) => fit(item, column));
  const rank = (item: DashboardItem) => {
    if (item.key !== lead?.key) {
      return item.y + item.h / 2;
    }

    return lead.edge === 'top' ? item.y + NOT_PAST : item.y + item.h - NOT_PAST;
  };
  const order = fitted
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.static)
    .sort(
      (a, b) =>
        rank(a.item) - rank(b.item) || a.item.x - b.item.x || a.index - b.index,
    );
  // Pinned blocks first: nothing moves them.
  const placed: DashboardItem[] = fitted.filter((item) => item.static);

  for (const { item } of order) {
    // Only the blocks already placed in the same columns can stop it.
    const below = placed.filter(
      (other) => other.x < item.x + item.w && item.x < other.x + other.w,
    );
    const overlaps = (y: number) =>
      below.filter((other) => other.y < y + item.h && y < other.y + other.h);
    let y = item.y;

    if (overlaps(y).length === 0) {
      // Up to the nearest block above it, or the top.
      y = Math.max(
        0,
        ...below
          .filter((other) => other.y + other.h <= y)
          .map((other) => other.y + other.h),
      );
    }

    // Still on top of a block placed before it: under that block.
    for (let hit = overlaps(y); hit.length; hit = overlaps(y)) {
      y = Math.max(...hit.map((other) => other.y + other.h));
    }

    placed.push({ ...item, y });
  }

  const byKey = new Map(placed.map((item) => [item.key, item]));

  return fitted.map((item) => byKey.get(item.key)!);
}

function replace(
  items: readonly DashboardItem[],
  key: Key,
  change: Partial<DashboardItem>,
): DashboardItem[] {
  return items.map((item) =>
    item.key === key ? { ...item, ...change } : item,
  );
}

/**
 * The layout with one block put at column `x`, row `y`, the others making
 * room. A block whose middle comes onto another block trades places with
 * it, so two blocks swap in one move; one dragged sideways only partly
 * over its neighbour stays where it was until its middle gets there.
 */
export function moveItem(
  items: readonly DashboardItem[],
  key: Key,
  x: number,
  y: number,
  column: number,
): DashboardItem[] {
  const from = items.find((item) => item.key === key);

  if (from === undefined || from.static) {
    return compact(items, column);
  }

  const moved = fit({ ...from, x, y }, column);
  const hit = items.filter((item) => collides(moved, item));

  if (hit.length === 1) {
    const other = hit[0]!;
    const middleX = moved.x + moved.w / 2;
    const middleY = moved.y + moved.h / 2;
    const onIt =
      middleX >= other.x &&
      middleX < other.x + other.w &&
      middleY >= other.y &&
      middleY < other.y + other.h;

    // A pinned block never trades places: one dragged sideways onto it
    // waits beside it.
    if (onIt && !other.static) {
      const swapped = swap(items, from, moved, other, column);

      if (swapped) {
        return swapped;
      }
    } else if (moved.y === from.y && moved.x !== from.x) {
      // Sideways, partly over its neighbour: it waits for its middle.
      return compact(items, column);
    }
  }

  const lead: Lead | undefined =
    y === from.y ? undefined : { key, edge: y < from.y ? 'top' : 'bottom' };

  return compact(replace(items, key, { x: moved.x, y: moved.y }), column, lead);
}

/**
 * `other` put where `from` was: level with it, and on the side `moved`
 * came from. `null` when it would not fit there.
 */
function swap(
  items: readonly DashboardItem[],
  from: DashboardItem,
  moved: DashboardItem,
  other: DashboardItem,
  column: number,
): DashboardItem[] | null {
  const right = moved.x > from.x;
  const down = moved.y > from.y;
  // The dragged block takes the other's place outright, its far edge on
  // the other's: half over it already means the two have traded.
  const target = {
    ...moved,
    x:
      moved.x === from.x
        ? moved.x
        : clamp(
            right ? other.x + other.w - moved.w : other.x,
            0,
            column - moved.w,
          ),
    y:
      moved.y === from.y
        ? moved.y
        : Math.max(0, down ? other.y + other.h - moved.h : other.y),
  };
  const x = clamp(
    right ? from.x : from.x + from.w - other.w,
    0,
    column - other.w,
  );
  const placed = { ...other, x, y: from.y };
  const rest = items.filter(
    (item) => item.key !== from.key && item.key !== other.key,
  );

  if (
    collides(placed, target) ||
    rest.some((item) => collides(placed, item) || collides(target, item))
  ) {
    return null;
  }

  // Ranked by where they now stand: whichever is higher keeps the top.
  return compact(
    items.map((item) =>
      item.key === from.key ? target : item.key === other.key ? placed : item,
    ),
    column,
  );
}

/** The layout with one block resized to `w` × `h`, the others making room. */
export function resizeItem(
  items: readonly DashboardItem[],
  key: Key,
  w: number,
  h: number,
  column: number,
): DashboardItem[] {
  if (items.find((item) => item.key === key)?.static) {
    return compact(items, column);
  }

  // It keeps its place: the blocks it grows into make room.
  return compact(replace(items, key, { w, h }), column, { key, edge: 'top' });
}

/** Whether two layouts put every block in the same place at the same size. */
export function sameLayout(
  a: readonly DashboardItem[],
  b: readonly DashboardItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every((item, index) => {
      const other = b[index];

      return (
        other !== undefined &&
        item.key === other.key &&
        item.x === other.x &&
        item.y === other.y &&
        item.w === other.w &&
        item.h === other.h
      );
    })
  );
}

/**
 * One arrow key's move: a column sideways, or up or down past the next
 * block (a block moved into empty rows would rise straight back). `null`
 * when it can go no further that way.
 */
export function stepMove(
  items: readonly DashboardItem[],
  key: Key,
  direction: Direction,
  column: number,
): DashboardItem[] | null {
  const layout = compact(items, column);
  const item = layout.find((each) => each.key === key);

  if (!item || item.static) {
    return null;
  }

  if (direction === 'left' || direction === 'right') {
    // Column by column until it moves: over a neighbour it waits for its
    // middle, then trades places.
    const step = direction === 'left' ? -1 : 1;

    for (let x = item.x + step; x >= 0 && x + item.w <= column; x += step) {
      const next = moveItem(layout, key, x, item.y, column);

      if (!sameLayout(next, layout)) {
        return next;
      }
    }

    return null;
  }

  const bottom = Math.max(...layout.map((each) => each.y + each.h));
  const step = direction === 'up' ? -1 : 1;

  for (
    let y = item.y + step;
    direction === 'up' ? y >= 0 : y <= bottom;
    y += step
  ) {
    const next = moveItem(layout, key, item.x, y, column);
    const landed = next.find((each) => each.key === key)!;

    if (direction === 'up' ? landed.y < item.y : landed.y > item.y) {
      return next;
    }
  }

  return null;
}

/**
 * One arrow key's resize, from the bottom right corner: left and right a
 * column narrower or wider, up and down a row shorter or taller, within
 * the block's limits. `null` when it can go no further that way.
 */
export function stepResize(
  items: readonly DashboardItem[],
  key: Key,
  direction: Direction,
  column: number,
): DashboardItem[] | null {
  const layout = compact(items, column);
  const item = layout.find((each) => each.key === key);

  if (!item || item.static) {
    return null;
  }

  const [minW, maxW] = widthRange(item, column);
  const [minH, maxH] = heightRange(item);
  const w = clamp(
    item.w + (direction === 'left' ? -1 : direction === 'right' ? 1 : 0),
    minW,
    Math.min(maxW, column - item.x),
  );
  const h = clamp(
    item.h + (direction === 'up' ? -1 : direction === 'down' ? 1 : 0),
    minH,
    maxH,
  );

  return w === item.w && h === item.h
    ? null
    : resizeItem(layout, key, w, h, column);
}
