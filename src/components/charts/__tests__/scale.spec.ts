import { describe, expect, it } from 'vitest';
import { largest, niceScale, percents } from '../scale';

describe('chart scales', () => {
  it('rounds the axis up to a round step', () => {
    expect(niceScale(680)).toEqual([0, 200, 400, 600, 800]);
    expect(niceScale(9)).toEqual([0, 2.5, 5, 7.5, 10]);
    expect(niceScale(0)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(niceScale(-Infinity)).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });

  it('finds the largest reading past nulls, in long series too', () => {
    expect(largest([3, null, 8, Number.NaN, 2])).toBe(8);
    expect(largest(Array.from({ length: 200_000 }, (_, i) => i))).toBe(199_999);
  });

  it('gives whole percents adding up to 100', () => {
    expect(percents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percents([58, 24, 12, 6])).toEqual([58, 24, 12, 6]);
    expect(percents([0, 0])).toEqual([0, 0]);
  });
});
