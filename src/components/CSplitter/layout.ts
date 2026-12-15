import type { SplitterCollapseType, SplitterSize } from '../../types/splitter';

/** What a panel asks for: its size (left out, a share of what is left) and its bounds. */
export interface PanelSpec {
  size?: SplitterSize;
  min?: SplitterSize;
  max?: SplitterSize;
  collapsible?: boolean;
}

/** How small and how large a panel may be, in pixels. */
export interface PanelBounds {
  min: number;
  max: number;
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

function total(sizes: number[], indexes?: number[]): number {
  return (indexes ?? sizes.map((_, index) => index)).reduce(
    (sum, index) => sum + (sizes[index] ?? 0),
    0,
  );
}

/** A share of the splitter (`'30%'`), as opposed to pixels. */
export function isPercent(value: SplitterSize | undefined): boolean {
  return typeof value === 'string' && value.trim().endsWith('%');
}

/** A size in pixels, of a splitter `whole` pixels long. */
export function toPixels(
  value: SplitterSize | undefined,
  whole: number,
): number | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }

  const number = Number.parseFloat(value);

  if (Number.isNaN(number)) {
    return undefined;
  }

  return isPercent(value) ? (number / 100) * whole : number;
}

export function boundsOf(spec: PanelSpec, whole: number): PanelBounds {
  const min = Math.max(0, toPixels(spec.min, whole) ?? 0);
  const max = Math.max(min, toPixels(spec.max, whole) ?? whole);

  return { min, max };
}

/**
 * Moves `diff` pixels into the panels `indexes`, each by its size, none
 * past its bounds. Returns what did not fit.
 */
function spread(
  sizes: number[],
  indexes: number[],
  diff: number,
  bounds: PanelBounds[],
): number {
  let left = diff;
  let pool = indexes;

  while (Math.abs(left) > 0.01 && pool.length) {
    const sum = total(sizes, pool);
    const free: number[] = [];
    let moved = 0;

    for (const index of pool) {
      const share = sum > 0 ? (left * sizes[index]!) / sum : left / pool.length;
      const wanted = sizes[index]! + share;
      const next = clamp(wanted, bounds[index]!.min, bounds[index]!.max);

      moved += next - sizes[index]!;
      sizes[index] = next;

      if (next === wanted) {
        free.push(index);
      }
    }

    left -= moved;

    if (free.length === pool.length) {
      break;
    }

    pool = free;
  }

  return left;
}

/**
 * Every panel's size in pixels, in a splitter `whole` pixels long: the
 * sizes given, within their bounds; the panels with none share what is
 * left. When the sizes do not add up to the whole, the difference goes
 * to the panels with no size, then to those in percent, then to those in
 * pixels. A folded panel (a `collapsible` one at 0) stays at 0. A splitter
 * too small for the panels' `min`s shrinks them all alike.
 */
export function resolveSizes(whole: number, specs: PanelSpec[]): number[] {
  const bounds = specs.map((spec) => boundsOf(spec, whole));
  const asked = specs.map((spec, index) => {
    const wanted = toPixels(spec.size, whole);

    if (wanted === undefined) {
      return undefined;
    }

    return spec.collapsible && wanted <= 0
      ? 0
      : clamp(wanted, bounds[index]!.min, bounds[index]!.max);
  });
  const sizes = asked.map((size) => size ?? 0);
  let open = specs
    .map((_, index) => index)
    .filter((index) => asked[index] === undefined);

  // The panels with no size share what is left; one that cannot take its
  // share keeps its bound, and the others share again.
  while (open.length) {
    const fixed = sizes.reduce(
      (sum, size, index) => (open.includes(index) ? sum : sum + size),
      0,
    );
    const share = (whole - fixed) / open.length;
    const pinned = open.filter(
      (index) => share < bounds[index]!.min || share > bounds[index]!.max,
    );

    if (!pinned.length) {
      open.forEach((index) => (sizes[index] = share));
      break;
    }

    pinned.forEach(
      (index) =>
        (sizes[index] = clamp(share, bounds[index]!.min, bounds[index]!.max)),
    );
    open = open.filter((index) => !pinned.includes(index));
  }

  const unfolded = (index: number): boolean =>
    !(specs[index]!.collapsible && sizes[index] === 0 && asked[index] === 0);
  const tiers = [
    (index: number) => asked[index] === undefined,
    (index: number) => isPercent(specs[index]!.size),
    (index: number) =>
      asked[index] !== undefined && !isPercent(specs[index]!.size),
  ];
  let diff = whole - total(sizes);

  for (const tier of tiers) {
    if (Math.abs(diff) <= 0.01) {
      break;
    }

    diff = spread(
      sizes,
      specs.map((_, index) => index).filter((i) => tier(i) && unfolded(i)),
      diff,
      bounds,
    );
  }

  // Too narrow for every panel's `min` (a phone): each gives up its share,
  // so every panel still shows.
  const sum = total(sizes);

  if (sum > whole + 0.01 && sum > 0) {
    return sizes.map((size) => (size * whole) / sum);
  }

  return sizes;
}

/** The narrowest and the widest the panel before bar `index` can be made by dragging it. */
export function barRange(
  sizes: number[],
  index: number,
  bounds: PanelBounds[],
  collapsible: boolean[],
): PanelBounds {
  const before = index;
  const after = index + 1;
  const pair = sizes[before]! + sizes[after]!;
  const low = Math.max(
    collapsible[before] ? 0 : bounds[before]!.min,
    pair - bounds[after]!.max,
  );
  const high = Math.min(
    bounds[before]!.max,
    collapsible[after] ? pair : pair - bounds[after]!.min,
  );

  return { min: Math.max(0, low), max: Math.max(low, high) };
}

/**
 * The sizes after bar `index` moved `delta` pixels from `start`: only the
 * two panels beside it change, each within its bounds. A `collapsible`
 * panel dragged under half its `min` folds to 0, and opens again past it.
 */
export function moveBar(
  start: number[],
  index: number,
  delta: number,
  bounds: PanelBounds[],
  collapsible: boolean[],
): number[] {
  const before = index;
  const after = index + 1;
  const pair = start[before]! + start[after]!;
  const low = Math.max(bounds[before]!.min, pair - bounds[after]!.max);
  const high = Math.min(bounds[before]!.max, pair - bounds[after]!.min);
  let next = start[before]! + delta;

  if (
    collapsible[before] &&
    next < bounds[before]!.min / 2 &&
    pair <= bounds[after]!.max
  ) {
    next = 0;
  } else if (
    collapsible[after] &&
    pair - next < bounds[after]!.min / 2 &&
    pair <= bounds[before]!.max
  ) {
    next = pair;
  } else {
    next = clamp(next, low, Math.max(low, high));
  }

  const sizes = [...start];

  sizes[before] = next;
  sizes[after] = pair - next;

  return sizes;
}

/** Whether a `collapsible` panel is folded. */
export function isFolded(
  sizes: number[],
  index: number,
  collapsible: boolean[],
): boolean {
  return Boolean(collapsible[index]) && (sizes[index] ?? 0) < 0.5;
}

/**
 * What a bar's buttons do: `start` moves it towards the start (opens the
 * folded panel after it, or folds the panel before it), `end` the other
 * way. `undefined` where there is nothing to fold or open that way.
 */
export function foldActions(
  sizes: number[],
  index: number,
  collapsible: boolean[],
): Record<SplitterCollapseType, 'fold' | 'open' | undefined> {
  const before = index;
  const after = index + 1;
  const beforeFolded = isFolded(sizes, before, collapsible);
  const afterFolded = isFolded(sizes, after, collapsible);

  return {
    start: afterFolded
      ? 'open'
      : collapsible[before] && !beforeFolded
        ? 'fold'
        : undefined,
    end: beforeFolded
      ? 'open'
      : collapsible[after] && !afterFolded
        ? 'fold'
        : undefined,
  };
}

/**
 * The sizes after bar `index` moved all the way `towards` one end: the
 * panel on that side folds, or the folded panel on the other side opens
 * again at `restore` pixels (left out, half of the two, at least its `min`).
 */
export function foldBar(
  start: number[],
  index: number,
  towards: SplitterCollapseType,
  bounds: PanelBounds[],
  collapsible: boolean[],
  restore: (panel: number) => number | undefined,
): number[] {
  const action = foldActions(start, index, collapsible)[towards];
  const before = index;
  const after = index + 1;
  const pair = start[before]! + start[after]!;
  const sizes = [...start];

  if (!action) {
    return sizes;
  }

  // The panel that folds, or the one that opens; the other gives or takes.
  const panel =
    action === 'fold'
      ? towards === 'start'
        ? before
        : after
      : towards === 'start'
        ? after
        : before;
  const other = panel === before ? after : before;
  let size = 0;

  if (action === 'open') {
    const wanted = restore(panel) ?? Math.max(bounds[panel]!.min, pair / 2);

    size = clamp(
      wanted,
      Math.max(bounds[panel]!.min, pair - bounds[other]!.max),
      Math.max(0, Math.min(bounds[panel]!.max, pair - bounds[other]!.min)),
    );
  } else if (pair > bounds[other]!.max) {
    size = pair - bounds[other]!.max;
  }

  sizes[panel] = size;
  sizes[other] = pair - size;

  return sizes;
}
