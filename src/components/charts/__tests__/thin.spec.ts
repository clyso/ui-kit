import { describe, expect, it } from 'vitest';
import { BREAK, lowerBound, nearestIndex, thin, upperBound } from '../thin';

describe('thinning a long series', () => {
  it('keeps every reading while there are few a pixel, breaking at a gap', () => {
    const values = [1, 2, null, 4, 5];

    expect(thin(values, 0, 4, (i) => i * 100, 400)).toEqual([
      0,
      1,
      BREAK,
      3,
      4,
    ]);
  });

  it('keeps the first, lowest, highest and last of each pixel column', () => {
    // 1 000 readings in 10 columns of 100: a peak and a dip in column 3.
    const values = Array.from({ length: 1000 }, (_, i) =>
      i === 345 ? 99 : i === 377 ? -99 : i % 7,
    );
    const picked = thin(values, 0, 999, (i) => i / 100, 10);

    expect(picked.length).toBeLessThanOrEqual(40);
    expect(picked).toContain(345);
    expect(picked).toContain(377);
    expect(picked[0]).toBe(0);
    expect(picked[picked.length - 1]).toBe(999);
    // In order, so the line runs left to right.
    expect([...picked].sort((a, b) => a - b)).toEqual(picked);
  });

  it('breaks a thinned line at a missing reading, and only once', () => {
    const values = Array.from({ length: 1000 }, (_, i) =>
      i >= 500 && i < 520 ? null : 1,
    );
    const picked = thin(values, 0, 999, (i) => i / 100, 10);

    expect(picked.filter((i) => i === BREAK)).toHaveLength(1);
    expect(picked).toContain(499);
    expect(picked).toContain(520);
  });

  it('finds readings by time', () => {
    const times = [10, 20, 20, 30, 40];

    expect(lowerBound(times, 20)).toBe(1);
    expect(upperBound(times, 20)).toBe(3);
    expect(lowerBound(times, 99)).toBe(5);
    expect(nearestIndex(times, 33)).toBe(3);
    expect(nearestIndex(times, 36)).toBe(4);
    // Kept to the range asked.
    expect(nearestIndex(times, 0, 2, 4)).toBe(2);
    expect(nearestIndex(times, 25, 3, 2)).toBe(-1);
  });
});
