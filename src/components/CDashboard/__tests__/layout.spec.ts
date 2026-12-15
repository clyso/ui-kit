import { describe, expect, it } from 'vitest';
import type { DashboardItem } from '../../../types/dashboard';
import {
  collides,
  compact,
  fit,
  moveItem,
  resizeItem,
  sameLayout,
  stepMove,
  stepResize,
} from '../layout';

const item = (
  key: string,
  x: number,
  y: number,
  w: number,
  h: number,
  limits: Partial<DashboardItem> = {},
): DashboardItem => ({ key, x, y, w, h, ...limits });

/** Each block's place and size, by key, for short assertions. */
function cells(items: DashboardItem[]) {
  return Object.fromEntries(
    items.map(({ key, x, y, w, h }) => [key, [x, y, w, h]]),
  );
}

/** Whether no two blocks share a cell. */
function apart(items: DashboardItem[]) {
  return items.every((a) => items.every((b) => !collides(a, b)));
}

describe('collides', () => {
  it('is true for blocks that share a cell', () => {
    expect(collides(item('a', 0, 0, 4, 2), item('b', 3, 1, 4, 2))).toBe(true);
  });

  it('is false for blocks side by side or one on another', () => {
    expect(collides(item('a', 0, 0, 4, 2), item('b', 4, 0, 4, 2))).toBe(false);
    expect(collides(item('a', 0, 0, 4, 2), item('b', 0, 2, 4, 2))).toBe(false);
  });

  it('is false for a block and itself', () => {
    const a = item('a', 0, 0, 4, 2);

    expect(collides(a, { ...a })).toBe(false);
  });
});

describe('fit', () => {
  it('keeps a block inside the grid', () => {
    expect(cells([fit(item('a', 10, -3, 4, 2), 12)])).toEqual({
      a: [8, 0, 4, 2],
    });
  });

  it('is never wider than the grid', () => {
    expect(fit(item('a', 0, 0, 20, 2), 12).w).toBe(12);
  });

  it('holds a size between its limits', () => {
    const limits = { minW: 3, maxW: 6, minH: 2, maxH: 4 };

    expect(cells([fit(item('a', 0, 0, 1, 9, limits), 12)])).toEqual({
      a: [0, 0, 3, 4],
    });
    expect(cells([fit(item('a', 0, 0, 9, 1, limits), 12)])).toEqual({
      a: [0, 0, 6, 2],
    });
  });

  it('rounds to whole cells', () => {
    expect(cells([fit(item('a', 1.4, 2.6, 3.5, 1.2), 12)])).toEqual({
      a: [1, 3, 4, 1],
    });
  });

  it('keeps fields of the app’s own', () => {
    expect(fit({ ...item('a', 0, 0, 2, 2), minW: 2 }, 12).minW).toBe(2);
  });
});

describe('compact', () => {
  it('raises every block as far as it goes', () => {
    const layout = compact(
      [item('a', 0, 3, 6, 2), item('b', 6, 5, 6, 2), item('c', 0, 9, 6, 2)],
      12,
    );

    expect(cells(layout)).toEqual({
      a: [0, 0, 6, 2],
      b: [6, 0, 6, 2],
      c: [0, 2, 6, 2],
    });
  });

  it('pushes a block off another below it', () => {
    const layout = compact([item('a', 0, 0, 6, 4), item('b', 3, 2, 6, 2)], 12);

    expect(cells(layout)).toEqual({ a: [0, 0, 6, 4], b: [3, 4, 6, 2] });
    expect(apart(layout)).toBe(true);
  });

  it('stops a block under the nearest one in its columns', () => {
    const layout = compact(
      [item('a', 0, 0, 4, 3), item('b', 4, 0, 8, 1), item('c', 2, 6, 6, 2)],
      12,
    );

    expect(cells(layout).c).toEqual([2, 3, 6, 2]);
  });

  it('puts a block with no row at the bottom', () => {
    const layout = compact(
      [item('a', 0, 0, 12, 2), item('b', 0, Infinity, 4, 2)],
      12,
    );

    expect(cells(layout).b).toEqual([0, 2, 4, 2]);
  });

  it('keeps the list in its own order', () => {
    const layout = compact([item('b', 0, 4, 2, 2), item('a', 0, 0, 2, 2)], 12);

    expect(layout.map((each) => each.key)).toEqual(['b', 'a']);
  });

  it('never leaves two blocks on one cell', () => {
    const layout = compact(
      [
        item('a', 0, 0, 5, 3),
        item('b', 2, 1, 5, 3),
        item('c', 4, 0, 5, 2),
        item('d', 1, 2, 8, 1),
        item('e', 0, 0, 12, 1),
      ],
      12,
    );

    expect(apart(layout)).toBe(true);
  });
});

describe('moveItem', () => {
  const stack = [item('a', 0, 0, 6, 4), item('b', 0, 4, 6, 2)];

  it('swaps a block dragged up past the middle of the one above', () => {
    expect(cells(moveItem(stack, 'b', 0, 0, 12))).toEqual({
      a: [0, 2, 6, 4],
      b: [0, 0, 6, 2],
    });
  });

  it('leaves it under a block it has not passed the middle of', () => {
    expect(cells(moveItem(stack, 'b', 0, 3, 12))).toEqual({
      a: [0, 0, 6, 4],
      b: [0, 4, 6, 2],
    });
  });

  it('takes a block dragged down past the middle of the one below to its other side', () => {
    const layout = [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 4)];

    expect(cells(moveItem(layout, 'a', 0, 4, 12))).toEqual({
      a: [0, 4, 6, 2],
      b: [0, 0, 6, 4],
    });
  });

  it('swaps a tall block dragged up until its top passes the middle of a short one', () => {
    const layout = [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 4)];

    expect(cells(moveItem(layout, 'b', 0, 1, 12)).b).toEqual([0, 2, 6, 4]);
    expect(cells(moveItem(layout, 'b', 0, 0, 12))).toEqual({
      a: [0, 4, 6, 2],
      b: [0, 0, 6, 4],
    });
  });

  it('swaps a tall block dragged down until its bottom passes the middle of a short one', () => {
    const layout = [item('a', 0, 0, 6, 4), item('b', 0, 4, 6, 2)];

    expect(cells(moveItem(layout, 'a', 0, 1, 12)).a).toEqual([0, 0, 6, 4]);
    expect(cells(moveItem(layout, 'a', 0, 2, 12))).toEqual({
      a: [0, 2, 6, 4],
      b: [0, 0, 6, 2],
    });
  });

  it('trades places with the block it lands on', () => {
    const layout = moveItem(
      [item('a', 0, 0, 4, 2), item('b', 6, 0, 6, 3)],
      'a',
      5,
      0,
      12,
    );

    expect(cells(layout)).toEqual({ a: [8, 0, 4, 2], b: [0, 0, 6, 3] });
  });

  it('makes room, without trading, when it covers more than one block', () => {
    const layout = moveItem(
      [item('a', 0, 0, 4, 2), item('c', 4, 0, 2, 2), item('b', 6, 0, 6, 3)],
      'a',
      5,
      0,
      12,
    );

    expect(apart(layout)).toBe(true);
    expect(layout.find((one) => one.key === 'a')?.x).toBe(5);
  });

  it('raises a block dropped in empty rows', () => {
    expect(cells(moveItem([item('a', 0, 0, 4, 2)], 'a', 8, 10, 12))).toEqual({
      a: [8, 0, 4, 2],
    });
  });
});

describe('moveItem: swapping', () => {
  const pair = [item('a', 0, 0, 6, 2), item('b', 6, 0, 6, 2)];

  it('swaps two blocks side by side in one move, once the middle is over the other', () => {
    expect(cells(moveItem(pair, 'a', 4, 0, 12))).toEqual({
      a: [6, 0, 6, 2],
      b: [0, 0, 6, 2],
    });
    expect(cells(moveItem(pair, 'b', 2, 0, 12))).toEqual({
      a: [6, 0, 6, 2],
      b: [0, 0, 6, 2],
    });
  });

  it('leaves both in place while the dragged one is only partly over its neighbour', () => {
    expect(cells(moveItem(pair, 'a', 2, 0, 12))).toEqual(cells(pair));
  });

  it('swaps a block with the one under it', () => {
    const stack = [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 2)];
    const next = moveItem(stack, 'a', 0, 2, 12);

    expect(cells(next)).toEqual({ a: [0, 2, 6, 2], b: [0, 0, 6, 2] });
    expect(apart(next)).toBe(true);
  });

  it('puts a narrower neighbour on the side the block came from', () => {
    const blocks = [item('a', 0, 0, 6, 2), item('b', 6, 0, 3, 2)];

    expect(cells(moveItem(blocks, 'a', 5, 0, 12))).toEqual({
      a: [3, 0, 6, 2],
      b: [0, 0, 3, 2],
    });
  });
});

describe('pinned blocks', () => {
  const pin = { static: true };

  it('stay where they are, empty rows above them included; the others stop under them', () => {
    const layout = compact(
      [
        item('s', 0, 2, 6, 2, pin),
        item('a', 0, 5, 6, 2),
        item('b', 0, 6, 6, 3),
      ],
      12,
    );

    expect(cells(layout)).toEqual({
      s: [0, 2, 6, 2],
      a: [0, 4, 6, 2],
      b: [0, 6, 6, 3],
    });
  });

  it('cannot be moved or resized', () => {
    const blocks = [item('s', 0, 2, 6, 2, pin), item('a', 6, 0, 6, 2)];

    expect(cells(moveItem(blocks, 's', 6, 0, 12))).toEqual(
      cells(compact(blocks, 12)),
    );
    expect(cells(resizeItem(blocks, 's', 8, 4, 12))).toEqual(
      cells(compact(blocks, 12)),
    );
    expect(stepMove(blocks, 's', 'up', 12)).toBeNull();
    expect(stepResize(blocks, 's', 'right', 12)).toBeNull();
  });

  it('never trade places: a block dragged sideways onto one waits beside it', () => {
    const blocks = [item('a', 0, 0, 6, 2), item('s', 6, 0, 6, 2, pin)];

    expect(cells(moveItem(blocks, 'a', 4, 0, 12))).toEqual(cells(blocks));
    expect(stepMove(blocks, 'a', 'right', 12)).toBeNull();
  });

  it('push a block dropped on one under it', () => {
    const blocks = [item('s', 0, 0, 6, 2, pin), item('a', 0, 2, 6, 2)];
    const next = moveItem(blocks, 'a', 0, 0, 12);

    expect(cells(next)).toEqual({ s: [0, 0, 6, 2], a: [0, 2, 6, 2] });
    expect(apart(next)).toBe(true);
  });
});

describe('resizeItem', () => {
  it('pushes the blocks below a taller block down', () => {
    const layout = resizeItem(
      [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 2)],
      'a',
      6,
      5,
      12,
    );

    expect(cells(layout)).toEqual({ a: [0, 0, 6, 5], b: [0, 5, 6, 2] });
  });

  it('keeps a block that grows past the middle of the one below in its place', () => {
    const layout = resizeItem(
      [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 2)],
      'a',
      6,
      9,
      12,
    );

    expect(cells(layout)).toEqual({ a: [0, 0, 6, 9], b: [0, 9, 6, 2] });
  });

  it('holds the size between the block’s limits', () => {
    const layout = resizeItem(
      [item('a', 0, 0, 4, 2, { maxW: 6, minH: 2 })],
      'a',
      10,
      1,
      12,
    );

    expect(cells(layout).a).toEqual([0, 0, 6, 2]);
  });

  it('lifts the blocks below a shorter block', () => {
    const layout = resizeItem(
      [item('a', 0, 0, 6, 4), item('b', 0, 4, 6, 2)],
      'a',
      6,
      2,
      12,
    );

    expect(cells(layout).b).toEqual([0, 2, 6, 2]);
  });
});

describe('sameLayout', () => {
  it('compares places and sizes', () => {
    const a = [item('a', 0, 0, 2, 2)];

    expect(sameLayout(a, [item('a', 0, 0, 2, 2)])).toBe(true);
    expect(sameLayout(a, [item('a', 1, 0, 2, 2)])).toBe(false);
    expect(sameLayout(a, [])).toBe(false);
  });
});

describe('stepMove', () => {
  it('swaps with the neighbour in a few right-arrow presses', () => {
    let layout: DashboardItem[] = [
      item('a', 0, 0, 6, 2),
      item('b', 6, 0, 6, 2),
    ];

    layout = stepMove(layout, 'a', 'right', 12)!;

    expect(cells(layout)).toEqual({ a: [6, 0, 6, 2], b: [0, 0, 6, 2] });
    expect(stepMove(layout, 'a', 'right', 12)).toBeNull();
  });

  const layout = [item('a', 0, 0, 6, 2), item('b', 0, 2, 6, 4)];

  it('moves a column sideways', () => {
    expect(cells(stepMove(layout, 'a', 'right', 12)!).a).toEqual([1, 0, 6, 2]);
  });

  it('stops at the grid’s edges', () => {
    expect(stepMove(layout, 'a', 'left', 12)).toBeNull();
    expect(stepMove([item('a', 6, 0, 6, 2)], 'a', 'right', 12)).toBeNull();
  });

  it('moves down past the next block, not into rows it would rise from', () => {
    expect(cells(stepMove(layout, 'a', 'down', 12)!)).toEqual({
      a: [0, 4, 6, 2],
      b: [0, 0, 6, 4],
    });
  });

  it('moves up past the block above', () => {
    expect(cells(stepMove(layout, 'b', 'up', 12)!)).toEqual({
      a: [0, 4, 6, 2],
      b: [0, 0, 6, 4],
    });
  });

  it('cannot go up from the top or down from the bottom', () => {
    expect(stepMove(layout, 'a', 'up', 12)).toBeNull();
    expect(stepMove(layout, 'b', 'down', 12)).toBeNull();
  });

  it('is null for a key not in the layout', () => {
    expect(stepMove(layout, 'z', 'down', 12)).toBeNull();
  });
});

describe('stepResize', () => {
  const layout = [item('a', 0, 0, 6, 2, { minW: 5, maxH: 3 })];

  it('widens and narrows by a column, heightens and shortens by a row', () => {
    expect(cells(stepResize(layout, 'a', 'right', 12)!).a).toEqual([
      0, 0, 7, 2,
    ]);
    expect(cells(stepResize(layout, 'a', 'left', 12)!).a).toEqual([0, 0, 5, 2]);
    expect(cells(stepResize(layout, 'a', 'down', 12)!).a).toEqual([0, 0, 6, 3]);
    expect(cells(stepResize(layout, 'a', 'up', 12)!).a).toEqual([0, 0, 6, 1]);
  });

  it('stops at the block’s limits', () => {
    const smallest = [item('a', 0, 0, 5, 3, { minW: 5, maxH: 3 })];

    expect(stepResize(smallest, 'a', 'left', 12)).toBeNull();
    expect(stepResize(smallest, 'a', 'down', 12)).toBeNull();
  });

  it('stops at the grid’s right edge', () => {
    expect(stepResize([item('a', 8, 0, 4, 2)], 'a', 'right', 12)).toBeNull();
  });
});
