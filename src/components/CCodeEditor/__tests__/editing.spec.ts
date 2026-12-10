import { describe, expect, it } from 'vitest';
import { insertIndent, newLine, shiftLines, type CodeEdit } from '../editing';

function run(value: string, edit: CodeEdit | undefined): string {
  return edit
    ? value.slice(0, edit.from) + edit.text + value.slice(edit.to)
    : value;
}

describe('insertIndent', () => {
  it('adds spaces up to the next tab stop', () => {
    expect(insertIndent('ab', 2, 2).text).toBe('  ');
    expect(insertIndent('abc', 3, 2).text).toBe(' ');
    expect(insertIndent('x\nabc', 5, 4).text).toBe(' ');
    expect(insertIndent('', 0, 4)).toMatchObject({ start: 4, end: 4 });
  });

  it('counts a tab character before the caret as far as its stop', () => {
    // `\ta` ends at column 5 with stops of four: three spaces to eight.
    expect(insertIndent('\ta', 2, 4).text).toBe('   ');
    expect(insertIndent('x\n\t', 3, 2).text).toBe('  ');
  });

  it('adds one tab character with tabs, wherever the caret is', () => {
    expect(insertIndent('abc', 3, 4, true)).toMatchObject({
      text: '\t',
      start: 4,
      end: 4,
    });
  });
});

describe('shiftLines', () => {
  const value = 'pool: rbd\nquota:\n  max: 1\n\nsize: 3';

  it('indents every line the selection touches, but not an empty one', () => {
    const edit = shiftLines(value, 12, value.length, 2, false);

    expect(run(value, edit)).toBe(
      'pool: rbd\n  quota:\n    max: 1\n\n  size: 3',
    );
    // The selection keeps the same characters.
    const after = run(value, edit);

    expect(after.slice(edit!.start, edit!.end)).toBe(
      value
        .slice(12, value.length)
        .replace(/^(?=.)/gm, '  ')
        .slice(2),
    );
  });

  it('takes in the new indent of a selection from a line start', () => {
    const edit = shiftLines(value, 10, 16, 2, false);

    expect(run(value, edit).slice(edit!.start, edit!.end)).toBe('  quota:');
  });

  it('leaves out the line a selection ends at the start of', () => {
    const edit = shiftLines(value, 10, 17, 2, false);

    expect(run(value, edit)).toBe('pool: rbd\n  quota:\n  max: 1\n\nsize: 3');
    expect(edit!.end).toBe(19);
  });

  it('outdents by up to one step, a tab or spaces', () => {
    expect(
      run('    a\n b\n\tc', shiftLines('    a\n b\n\tc', 0, 10, 2, true)),
    ).toBe('  a\nb\nc');
  });

  it('indents with a tab character with tabs, and outdents one', () => {
    const block = 'all:\n\tmake a\n  b';

    expect(run(block, shiftLines(block, 0, block.length, 4, false, true))).toBe(
      '\tall:\n\t\tmake a\n\t  b',
    );
    expect(run(block, shiftLines(block, 0, block.length, 4, true, true))).toBe(
      'all:\nmake a\nb',
    );
  });

  it('keeps a caret inside the removed indent at the line start', () => {
    const edit = shiftLines('    key: 1', 1, 1, 2, true);

    expect(edit).toMatchObject({ text: '  key: 1', start: 0, end: 0 });
  });

  it('gives nothing when no line can move', () => {
    expect(shiftLines('a\nb', 0, 3, 2, true)).toBeUndefined();
    expect(shiftLines('\n\n', 0, 1, 2, false)).toBeUndefined();
  });
});

describe('newLine', () => {
  it('starts the new line at the indent of the one it breaks', () => {
    const value = 'quota:\n  max: 1';
    const edit = newLine(value, value.length, value.length);

    expect(run(value, edit)).toBe('quota:\n  max: 1\n  ');
    expect(edit.start).toBe(value.length + 3);
  });

  it('keeps only the indent before the caret, and replaces a selection', () => {
    expect(newLine('    key', 2, 2).text).toBe('\n  ');
    expect(run('a: 1 2', newLine('a: 1 2', 4, 6))).toBe('a: 1\n');
  });

  it('keeps the indent in tab characters with tabs, the rest in spaces', () => {
    expect(newLine('\tcc', 3, 3, 4, true).text).toBe('\n\t');
    expect(newLine('      cc', 8, 8, 4, true).text).toBe('\n\t  ');
    expect(newLine('\t cc', 4, 4, 4, true).text).toBe('\n\t ');
  });

  it('keeps the indent in spaces without tabs, a tab as wide as drawn', () => {
    expect(newLine('\tcc', 3, 3, 4).text).toBe('\n    ');
    expect(newLine('  \tcc', 5, 5, 4).text).toBe('\n    ');
  });
});
