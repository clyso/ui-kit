/**
 * One change to the text: what `from`…`to` becomes, and the selection
 * after it.
 */
export interface CodeEdit {
  from: number;
  to: number;
  text: string;
  start: number;
  end: number;
}

function lineStart(value: string, at: number): number {
  return value.lastIndexOf('\n', at - 1) + 1;
}

// The column a text ends at as drawn: a tab character reaches the next
// stop.
function columnOf(text: string, tabSize: number): number {
  let column = 0;

  for (const char of text) {
    column += char === '\t' ? tabSize - (column % tabSize) : 1;
  }

  return column;
}

/**
 * Tab at a caret: a tab character with `tabs`, or else spaces up to the
 * next tab stop. The column is counted as drawn: a tab character before
 * the caret reaches a stop of its own.
 */
export function insertIndent(
  value: string,
  at: number,
  tabSize: number,
  tabs = false,
): CodeEdit {
  const column = columnOf(value.slice(lineStart(value, at), at), tabSize);
  const text = tabs ? '\t' : ' '.repeat(tabSize - (column % tabSize));

  return {
    from: at,
    to: at,
    text,
    start: at + text.length,
    end: at + text.length,
  };
}

/**
 * Tab or Shift+Tab over a selection, or Shift+Tab at a caret: every line it
 * touches moves one step right or left. A selection that ends at the start
 * of a line leaves that line alone, and an empty line is not indented. A
 * step in is a tab character with `tabs`, or else `tabSize` spaces; a step
 * out takes away a tab or up to `tabSize` spaces. Nothing to move gives
 * `undefined`.
 */
export function shiftLines(
  value: string,
  start: number,
  end: number,
  tabSize: number,
  outdent: boolean,
  tabs = false,
): CodeEdit | undefined {
  const from = lineStart(value, start);
  const last = end > start && value[end - 1] === '\n' ? end - 1 : end;
  const next = value.indexOf('\n', last);
  const to = next === -1 ? value.length : next;
  const lines = value.slice(from, to).split('\n');
  const step = tabs ? '\t' : ' '.repeat(tabSize);

  // How far each line moves: + for an indent, − for an outdent.
  const deltas = lines.map((line) => {
    if (!outdent) {
      return line.trim() === '' ? 0 : step.length;
    }

    if (line.startsWith('\t')) {
      return -1;
    }

    return -Math.min(tabSize, /^ */.exec(line)?.[0].length ?? 0);
  });

  if (deltas.every((delta) => delta === 0)) {
    return undefined;
  }

  const text = lines
    .map((line, index) => {
      const delta = deltas[index] ?? 0;

      return delta > 0 ? step + line : line.slice(-delta);
    })
    .join('\n');

  // A position in the block keeps its place in its line's text; one at the
  // very start of a line stays there, so a selection of whole lines takes
  // in the new indent.
  function map(position: number): number {
    if (position > to) {
      return position + text.length - (to - from);
    }

    let offset = from;
    let moved = 0;

    for (const [index, line] of lines.entries()) {
      const delta = deltas[index] ?? 0;

      if (position <= offset + line.length) {
        const column = position - offset;

        return (
          position +
          moved +
          (delta >= 0 ? (column === 0 ? 0 : delta) : -Math.min(-delta, column))
        );
      }

      offset += line.length + 1;
      moved += delta;
    }

    return position + moved;
  }

  return { from, to, text, start: map(start), end: map(end) };
}

/**
 * Enter: a new line, indented as far as the one the caret is on, in tab
 * characters with `tabs` (spaces for what is left under a stop), or else in
 * spaces. An indent already written that way is kept as it is.
 */
export function newLine(
  value: string,
  start: number,
  end: number,
  tabSize = 2,
  tabs = false,
): CodeEdit {
  const kept =
    /^[ \t]*/.exec(value.slice(lineStart(value, start), start))?.[0] ?? '';
  const width = columnOf(kept, tabSize);
  const indent = tabs
    ? '\t'.repeat(Math.floor(width / tabSize)) + ' '.repeat(width % tabSize)
    : ' '.repeat(width);
  const text = `\n${indent}`;

  return {
    from: start,
    to: end,
    text,
    start: start + text.length,
    end: start + text.length,
  };
}
