// A line diff of two texts: Myers' O((N+M)·D) algorithm, the one git uses,
// with the common head and tail cut off first. Within one change the removed
// lines come before the added ones, as git and every review tool shows them.

export type DiffKind = 'same' | 'add' | 'del';

export interface DiffLine {
  kind: DiffKind;
  text: string;
  /** Its number in the old text; none for an added line. */
  old?: number;
  /** Its number in the new text; none for a removed line. */
  new?: number;
}

/** The text's lines; a final newline does not start an empty one. */
export function splitLines(text: string): string[] {
  if (text === '') {
    return [];
  }

  const lines = text.split(/\r\n|\r|\n/);

  if (lines.at(-1) === '') {
    lines.pop();
  }

  return lines;
}

// Past this many edits the texts have little in common: shown as all of
// one removed and all of the other added, instead of a long search.
const MAX_EDITS = 4000;

type Op = 'same' | 'add' | 'del';

// The shortest edit script between a and b, as one op per line.
function myers(a: string[], b: string[]): Op[] | null {
  const n = a.length;
  const m = b.length;
  const max = Math.min(n + m, MAX_EDITS);
  const offset = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace: Int32Array[] = [];

  for (let d = 0; d <= max; d++) {
    // Only the diagonals step d can read, -d to d: the whole array each
    // step would hold hundreds of megabytes near the limit.
    trace.push(v.slice(offset - d, offset + d + 1));

    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])
          ? v[offset + k + 1]
          : v[offset + k - 1] + 1;
      let y = x - k;

      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }

      v[offset + k] = x;

      if (x >= n && y >= m) {
        return backtrack(trace, n, m);
      }
    }
  }

  return null;
}

// `trace[d]` holds diagonals -d to d, diagonal k at index k + d.
function backtrack(trace: Int32Array[], n: number, m: number): Op[] {
  const ops: Op[] = [];
  let x = n;
  let y = m;

  for (let d = trace.length - 1; d > 0; d--) {
    const v = trace[d];
    const k = x - y;
    const down = k === -d || (k !== d && v[k - 1 + d] < v[k + 1 + d]);
    const prevK = down ? k + 1 : k - 1;
    const prevX = v[prevK + d];
    const prevY = prevX - prevK;

    while (x > prevX && y > prevY) {
      ops.push('same');
      x--;
      y--;
    }

    ops.push(down ? 'add' : 'del');
    x = prevX;
    y = prevY;
  }

  while (x > 0 && y > 0) {
    ops.push('same');
    x--;
    y--;
  }

  return ops.reverse();
}

/** Every line of both texts, in order, each marked same, added or removed. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = splitLines(before);
  const b = splitLines(after);
  let head = 0;

  while (head < a.length && head < b.length && a[head] === b[head]) {
    head++;
  }

  let tail = 0;

  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  ) {
    tail++;
  }

  const midA = a.slice(head, a.length - tail);
  const midB = b.slice(head, b.length - tail);
  const ops: Op[] = myers(midA, midB) ?? [
    ...midA.map((): Op => 'del'),
    ...midB.map((): Op => 'add'),
  ];

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;

  for (; i < head; i++, j++) {
    lines.push({ kind: 'same', text: a[i], old: i + 1, new: j + 1 });
  }

  // A run of changes: its removed lines first, then its added ones.
  let removed: DiffLine[] = [];
  let added: DiffLine[] = [];
  const flush = () => {
    lines.push(...removed, ...added);
    removed = [];
    added = [];
  };

  for (const op of ops) {
    if (op === 'same') {
      flush();
      lines.push({ kind: 'same', text: a[i], old: i + 1, new: j + 1 });
      i++;
      j++;
    } else if (op === 'del') {
      removed.push({ kind: 'del', text: a[i], old: i + 1 });
      i++;
    } else {
      added.push({ kind: 'add', text: b[j], new: j + 1 });
      j++;
    }
  }

  flush();

  for (; i < a.length; i++, j++) {
    lines.push({ kind: 'same', text: a[i], old: i + 1, new: j + 1 });
  }

  return lines;
}

export type DiffRow =
  | (DiffLine & { type: 'line' })
  | { type: 'fold'; id: number; lines: DiffLine[] };

/**
 * The lines with long unchanged stretches folded: `context` lines are kept
 * on each side of a change. A stretch of under three lines is shown: its
 * fold would save next to nothing.
 */
export function foldLines(
  lines: DiffLine[],
  context: number,
  open: ReadonlySet<number>,
): DiffRow[] {
  const keep = Number.isFinite(context) ? Math.max(0, Math.floor(context)) : -1;
  const rows: DiffRow[] = [];
  let index = 0;

  while (index < lines.length) {
    if (lines[index].kind !== 'same') {
      rows.push({ ...lines[index], type: 'line' });
      index++;
      continue;
    }

    let end = index;

    while (end < lines.length && lines[end].kind === 'same') {
      end++;
    }

    const run = lines.slice(index, end);
    const before = index === 0 ? 0 : keep;
    const after = end === lines.length ? 0 : keep;
    const hidden = run.length - before - after;
    // Keyed by where the stretch starts in the old text: stable as long as
    // the texts are.
    const id = run[0].old ?? index;

    if (keep < 0 || hidden < 3 || open.has(id)) {
      rows.push(...run.map((line) => ({ ...line, type: 'line' as const })));
    } else {
      rows.push(
        ...run
          .slice(0, before)
          .map((line) => ({ ...line, type: 'line' as const })),
      );
      rows.push({
        type: 'fold',
        id,
        lines: run.slice(before, run.length - after),
      });
      rows.push(
        ...run
          .slice(run.length - after)
          .map((line) => ({ ...line, type: 'line' as const })),
      );
    }

    index = end;
  }

  return rows;
}

/** The strip's count in English: "1 change", "3 changes". */
export const changesInEnglish = (count: number): string =>
  count === 1 ? '1 change' : `${count} changes`;

/** A fold in English: "12 unchanged lines". */
export const foldInEnglish = (count: number): string =>
  count === 1 ? '1 unchanged line' : `${count} unchanged lines`;
