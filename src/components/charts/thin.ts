/** A break in a line: the readings on either side are not joined. */
export const BREAK = -1;

const finite = (value: number | null | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/**
 * The index of the first entry of `sorted` (ascending) at or past `value`;
 * `sorted.length` when there is none.
 */
export function lowerBound(sorted: ArrayLike<number>, value: number): number {
  let low = 0;
  let high = sorted.length;

  while (low < high) {
    const middle = (low + high) >>> 1;

    if (sorted[middle] < value) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  return low;
}

/**
 * The index of the first entry of `sorted` (ascending) past `value`;
 * `sorted.length` when there is none.
 */
export function upperBound(sorted: ArrayLike<number>, value: number): number {
  let low = 0;
  let high = sorted.length;

  while (low < high) {
    const middle = (low + high) >>> 1;

    if (sorted[middle] <= value) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }

  return low;
}

/**
 * The index of the entry of `sorted` (ascending) nearest to `value`,
 * searched between `from` and `to` (inclusive); -1 when that is empty.
 */
export function nearestIndex(
  sorted: ArrayLike<number>,
  value: number,
  from = 0,
  to = sorted.length - 1,
): number {
  if (to < from) {
    return -1;
  }

  const at = Math.min(to, Math.max(from, lowerBound(sorted, value)));

  return at > from && value - sorted[at - 1] <= sorted[at] - value
    ? at - 1
    : at;
}

/**
 * The readings worth drawing from `from` to `to` (indices, inclusive), in
 * order, with `BREAK` where a missing reading breaks the line. Up to two a
 * pixel column, every reading; past that, the first, lowest, highest and
 * last of each column (M4), so the line drawn looks the same as the whole
 * series while the path stays a few thousand points long.
 */
export function thin(
  values: ArrayLike<number | null | undefined>,
  from: number,
  to: number,
  column: (index: number) => number,
  columns: number,
): number[] {
  const picked: number[] = [];
  const all = to - from + 1 <= Math.max(1, columns) * 2;
  let open = false;
  // The column being gathered: its first, lowest, highest and last reading.
  let at = Number.NaN;
  let first = -1;
  let low = -1;
  let high = -1;
  let last = -1;

  const flush = () => {
    if (first < 0) {
      return;
    }

    const four = [first, low, high, last].sort((a, b) => a - b);

    for (let k = 0; k < 4; k++) {
      if (k === 0 || four[k] !== four[k - 1]) {
        picked.push(four[k]);
      }
    }

    first = -1;
  };

  for (let index = Math.max(0, from); index <= to; index++) {
    const value = values[index];

    if (!finite(value)) {
      flush();

      if (open) {
        picked.push(BREAK);
        open = false;
      }

      continue;
    }

    open = true;

    if (all) {
      picked.push(index);
      continue;
    }

    const here = Math.floor(column(index));

    if (here !== at || first < 0) {
      flush();
      at = here;
      first = low = high = last = index;
      continue;
    }

    last = index;

    if (value < (values[low] as number)) {
      low = index;
    }

    if (value > (values[high] as number)) {
      high = index;
    }
  }

  flush();

  if (picked[picked.length - 1] === BREAK) {
    picked.pop();
  }

  return picked;
}
