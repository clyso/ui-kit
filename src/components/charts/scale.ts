import type { ChartFormat } from '../../types/chart';

/** Numbers as the reader's locale writes them, to two decimals at most. */
export const defaultFormat: ChartFormat = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);

/** `defaultFormat` in a given language ("1.234,5" in German). */
export function localeFormat(locale?: string): ChartFormat {
  const formatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
  });

  return (value) => formatter.format(value);
}

/** A whole or decimal percent as the language writes it ("42 %" in German). */
export function percentText(value: number, locale?: string): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(value / 100);
}

/** A round step (1, 2, 2.5, 5 × 10ⁿ) at least `rough`. */
function niceStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough));

  return (
    [1, 2, 2.5, 5, 10]
      .map((each) => each * power)
      .find((each) => each >= rough) ?? 10 * power
  );
}

/**
 * Gridlines in round steps that hold `low` to `high`, from 0 when nothing
 * is below it: the y axis's five lines, more when the range crosses 0.
 */
export function niceRange(low: number, high: number, count = 4): number[] {
  const min = Number.isFinite(low) ? Math.min(0, low) : 0;
  const max = Number.isFinite(high) && high > min ? Math.max(0, high) : min + 1;
  // A range across 0 gets a step more, so a small dip below takes a
  // small band.
  const step = niceStep((max - min) / (min < 0 ? count + 1 : count));
  const first = Math.floor(min / step);
  const last = Math.max(first + 1, Math.ceil(max / step));

  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
}

/** A scale from 0 that holds `max` in `count` round steps. */
export function niceScale(max: number, count = 4): number[] {
  const top = Number.isFinite(max) && max > 0 ? max : 1;
  const step = niceStep(top / count);

  return Array.from({ length: count + 1 }, (_, index) =>
    Number((index * step).toPrecision(12)),
  );
}

/**
 * Numbers with as many decimals as a step of the axis needs (`extra` more
 * for a reading): 0.001 apart reads 0.001, not 0.
 */
export function stepFormat(
  step: number,
  extra = 0,
  locale?: string,
): ChartFormat {
  let decimals = 0;

  if (Number.isFinite(step) && step > 0) {
    decimals = Math.max(0, -Math.floor(Math.log10(step)));

    // 2.5 or 0.25 need one more place than their power of ten.
    if (
      Math.abs(step * 10 ** decimals - Math.round(step * 10 ** decimals)) > 1e-9
    ) {
      decimals += 1;
    }
  }

  const formatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: Math.min(10, decimals + extra),
  });

  return (value) => formatter.format(value);
}

/** The smallest finite number, by a loop, as `largest`. */
export function smallest(values: Iterable<number | null | undefined>): number {
  let low = Infinity;

  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value) && value < low) {
      low = value;
    }
  }

  return low;
}

/** The largest finite number, by a loop: a long series would overflow `Math.max(...)`. */
export function largest(values: Iterable<number | null | undefined>): number {
  let top = -Infinity;

  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value) && value > top) {
      top = value;
    }
  }

  return top;
}

/** Shares of a total as whole percents that add up to 100 (largest remainder). */
export function percents(values: number[]): number[] {
  const total = values.reduce((sum, each) => sum + Math.max(0, each), 0);

  if (total <= 0) {
    return values.map(() => 0);
  }

  const exact = values.map((each) => (Math.max(0, each) / total) * 100);
  const floors = exact.map(Math.floor);
  let left = 100 - floors.reduce((sum, each) => sum + each, 0);
  const order = exact
    .map((each, index) => ({ index, rest: each - Math.floor(each) }))
    .sort((a, b) => b.rest - a.rest);

  for (const { index } of order) {
    if (left <= 0) {
      break;
    }

    floors[index] += 1;
    left -= 1;
  }

  return floors;
}
