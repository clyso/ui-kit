import { describe, expect, it } from 'vitest';
import { diffLines, foldLines, splitLines } from '../diff';

const kinds = (before: string, after: string) =>
  diffLines(before, after).map((line) => `${line.kind[0]}${line.text}`);

describe('splitLines', () => {
  it('drops the empty line after a final newline', () => {
    expect(splitLines('a\nb\n')).toEqual(['a', 'b']);
    expect(splitLines('')).toEqual([]);
    expect(splitLines('a\r\nb')).toEqual(['a', 'b']);
  });
});

describe('diffLines', () => {
  it('marks nothing when the texts are the same', () => {
    expect(kinds('a\nb', 'a\nb')).toEqual(['sa', 'sb']);
  });

  it('puts a change’s removed lines before its added ones', () => {
    expect(kinds('a\nb\nc\nd', 'a\nB\nC\nd')).toEqual([
      'sa',
      'db',
      'dc',
      'aB',
      'aC',
      'sd',
    ]);
  });

  it('numbers the lines of each text', () => {
    const lines = diffLines('a\nb\nc', 'a\nx\nb\nc');

    expect(lines.map((line) => [line.old, line.new])).toEqual([
      [1, 1],
      [undefined, 2],
      [2, 3],
      [3, 4],
    ]);
  });

  it('finds the shortest edit between unlike texts', () => {
    expect(kinds('a\nb\nc\na\nb\nb\na', 'c\nb\na\nb\na\nc')).toHaveLength(9);
  });

  it('handles an empty side', () => {
    expect(kinds('', 'a\nb')).toEqual(['aa', 'ab']);
    expect(kinds('a', '')).toEqual(['da']);
  });
});

describe('foldLines', () => {
  const before = Array.from({ length: 20 }, (_, i) => `l${i}`).join('\n');
  const after = before.replace('l10', 'L10');

  it('keeps context around a change and folds the rest', () => {
    const rows = foldLines(diffLines(before, after), 3, new Set());

    expect(
      rows.map((row) => (row.type === 'fold' ? row.lines.length : row.text)),
    ).toEqual([7, 'l7', 'l8', 'l9', 'l10', 'L10', 'l11', 'l12', 'l13', 6]);
  });

  it('opens a fold by its id, and shows all with Infinity', () => {
    const lines = diffLines(before, after);
    const fold = foldLines(lines, 3, new Set()).find(
      (row) => row.type === 'fold',
    );

    expect(fold?.type).toBe('fold');

    const opened = foldLines(lines, 3, new Set([(fold as { id: number }).id]));

    expect(opened.filter((row) => row.type === 'fold')).toHaveLength(1);
    expect(
      foldLines(lines, Infinity, new Set()).every((row) => row.type === 'line'),
    ).toBe(true);
  });

  it('never folds under three lines', () => {
    const short = 'a\nb\nc\nd\ne\nf\ng\nh';
    const rows = foldLines(
      diffLines(short, short.replace('h', 'H')),
      3,
      new Set(),
    );

    expect(rows.find((row) => row.type === 'fold')).toMatchObject({
      lines: [{ text: 'a' }, { text: 'b' }, { text: 'c' }, { text: 'd' }],
    });

    const tight = 'a\nb\nc\nd\ne';

    expect(
      foldLines(diffLines(tight, tight.replace('e', 'E')), 3, new Set()).some(
        (row) => row.type === 'fold',
      ),
    ).toBe(false);
  });
});
