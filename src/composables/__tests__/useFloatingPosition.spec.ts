import { describe, expect, it } from 'vitest';
import { fallbacks } from '../useFloatingPosition';

describe('fallbacks', () => {
  it('tries the other alignments on the same side before the other side', () => {
    expect(fallbacks('top').slice(0, 5)).toEqual([
      'top-end',
      'top-start',
      'bottom',
      'bottom-end',
      'bottom-start',
    ]);
  });

  it('keeps the asked alignment first', () => {
    expect(fallbacks('bottom-start').slice(0, 5)).toEqual([
      'bottom-end',
      'bottom',
      'top-start',
      'top-end',
      'top',
    ]);
    expect(fallbacks('right-end').slice(0, 2)).toEqual([
      'right-start',
      'right',
    ]);
  });

  it('goes over or under when neither side has room', () => {
    expect(fallbacks('right-start').slice(5, 8)).toEqual([
      'bottom-start',
      'bottom-end',
      'bottom',
    ]);
  });
});
