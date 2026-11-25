import { describe, expect, it, vi } from 'vitest';
import { cellWidth, LineEditor, type LineEditorHost } from '../lineEditor';

// A host that keeps what was written, and the commands run.
function setup(cols = 80, complete?: (input: string) => string[]) {
  const runs: string[] = [];
  const host: LineEditorHost = {
    out: vi.fn(),
    cols: () => cols,
    run: (command) => runs.push(command),
    interrupt: vi.fn(),
    clear: vi.fn(),
    complete,
  };
  const editor = new LineEditor(host, '$ ');

  editor.start();

  return { editor, host, runs };
}

const type = (editor: LineEditor, text: string) =>
  Array.from(text).forEach((char) => editor.feed(char));

describe('LineEditor', () => {
  it('runs the typed line on Enter, trimmed', () => {
    const { editor, runs } = setup();

    type(editor, '  ceph -s ');
    editor.feed('\r');

    expect(runs).toEqual(['ceph -s']);
    expect(editor.waiting).toBe(false);
  });

  it('gives a new prompt for an empty line without running it', () => {
    const { editor, runs } = setup();

    editor.feed('\r');

    expect(runs).toEqual([]);
    expect(editor.waiting).toBe(true);
  });

  it('edits in the middle of the line', () => {
    const { editor } = setup();

    type(editor, 'ceph osd');
    editor.feed('\u001b[D'); // ←
    editor.feed('\u001b[D');
    editor.feed('\u001b[D');
    editor.feed('\u007f'); // Backspace takes the space
    type(editor, '-');
    editor.feed('\u0001'); // Ctrl+A, to the start
    editor.feed('\u001b[3~'); // Delete takes "c"

    expect(editor.value).toBe('eph-osd');
  });

  it('kills to the start, to the end and the word before the caret', () => {
    const { editor } = setup();

    type(editor, 'ceph osd pool ls');
    editor.feed('\u0017'); // Ctrl+W

    expect(editor.value).toBe('ceph osd pool ');

    editor.feed('\u0001');
    editor.feed('\u001b[1;5C'); // Ctrl+→, past "ceph"
    editor.feed('\u000b'); // Ctrl+K

    expect(editor.value).toBe('ceph');

    editor.feed('\u0015'); // Ctrl+U

    expect(editor.value).toBe('');
  });

  it('goes back through the commands run, and returns to the draft', () => {
    const { editor } = setup();

    type(editor, 'ceph -s');
    editor.feed('\r');
    editor.start();
    type(editor, 'ceph osd tree');
    editor.feed('\r');
    editor.start();
    type(editor, 'draft');

    editor.feed('\u001b[A');
    expect(editor.value).toBe('ceph osd tree');
    editor.feed('\u001b[A');
    expect(editor.value).toBe('ceph -s');
    editor.feed('\u001b[A');
    expect(editor.value).toBe('ceph -s');
    editor.feed('\u001b[B');
    editor.feed('\u001b[B');
    expect(editor.value).toBe('draft');
  });

  it('keeps one entry for a command run twice in a row', () => {
    const { editor } = setup();

    for (let i = 0; i < 2; i += 1) {
      type(editor, 'ceph -s');
      editor.feed('\r');
      editor.start();
    }

    editor.feed('\u001b[A');
    editor.feed('\u001b[A');

    expect(editor.value).toBe('ceph -s');
  });

  it('drops the line on Ctrl+C and says so', () => {
    const { editor, host, runs } = setup();

    type(editor, 'ceph osd out 12');
    editor.feed('\u0003');

    expect(runs).toEqual([]);
    expect(host.interrupt).toHaveBeenCalledOnce();
    expect(host.out).toHaveBeenCalledWith('^C\r\n');
    expect(editor.value).toBe('');
    expect(editor.waiting).toBe(true);
  });

  it('passes Ctrl+C on while a command runs', () => {
    const { editor, host } = setup();

    type(editor, 'sleep 10');
    editor.feed('\r');
    editor.feed('\u0003');

    expect(host.interrupt).toHaveBeenCalledOnce();
  });

  it('runs each pasted line in turn', () => {
    const { editor, runs } = setup();

    editor.feed('ceph -s\nceph df\n');
    expect(runs).toEqual(['ceph -s']);

    editor.start();
    expect(runs).toEqual(['ceph -s', 'ceph df']);
  });

  it('completes a single match, and lists several', () => {
    const options = ['ceph osd tree', 'ceph osd tier'];
    const { editor, host } = setup(80, (input) =>
      options.filter((option) => option.startsWith(input)),
    );

    type(editor, 'ceph osd t');
    editor.feed('\t');
    // Both start "ceph osd t": nothing more to fill, so they are listed.
    expect(editor.value).toBe('ceph osd t');
    expect(host.out).toHaveBeenCalledWith(
      '\r\nceph osd tree  ceph osd tier\r\n',
    );

    type(editor, 'r');
    editor.feed('\t');
    expect(editor.value).toBe('ceph osd tree ');
  });

  it('ignores keys it has no use for', () => {
    const { editor } = setup();

    type(editor, 'ls');
    editor.feed('\u001bOP'); // F1

    expect(editor.value).toBe('ls');
  });

  it('puts the caret back on the right row of a line longer than the screen', () => {
    const { editor, host } = setup(10);

    // "$ " + 12 characters: two rows; the caret at the end, on row 1.
    type(editor, 'abcdefghijkl');
    vi.mocked(host.out).mockClear();
    editor.feed('\u0001'); // to the start: up one row, column 2

    expect(vi.mocked(host.out).mock.calls[0][0]).toBe(
      '\u001b[1A\r\u001b[J$ abcdefghijkl\u001b[1A\r\u001b[2C',
    );
  });

  it('searches back through history on Ctrl+R', () => {
    const { editor, runs } = setup();

    for (const command of ['ceph -s', 'ceph osd tree', 'ceph df']) {
      type(editor, command);
      editor.feed('\r');
      editor.start();
    }

    editor.feed('\u0012'); // Ctrl+R
    type(editor, 'osd');
    expect(editor.value).toBe('ceph osd tree');

    editor.feed('\u0012'); // nothing older holds "osd": it stays
    expect(editor.value).toBe('ceph osd tree');

    editor.feed('\r');
    expect(runs.at(-1)).toBe('ceph osd tree');
  });

  it('puts the line back when Ctrl+G cancels the search', () => {
    const { editor } = setup();

    type(editor, 'ceph -s');
    editor.feed('\r');
    editor.start();
    type(editor, 'draft');
    editor.feed('\u0012');
    type(editor, 'ceph');
    editor.feed('\u0007');

    expect(editor.value).toBe('draft');
  });

  it('takes a match into the line on an arrow, to edit it', () => {
    const { editor } = setup();

    type(editor, 'ceph osd out 12');
    editor.feed('\r');
    editor.start();
    editor.feed('\u0012');
    type(editor, 'out');
    editor.feed('\u001b[D'); // ←: leaves the search, moves the caret
    editor.feed('\u007f');
    type(editor, '3');

    // ← before "2", Backspace takes "1".
    expect(editor.value).toBe('ceph osd out 32');
  });

  it('types keys pressed while a command ran at the next prompt', () => {
    const { editor, runs } = setup();

    type(editor, 'ceph -w');
    editor.feed('\r');
    type(editor, 'ceph df');
    editor.feed('\r');
    editor.start();

    expect(runs).toEqual(['ceph -w', 'ceph df']);
  });

  it('drops the keys typed ahead on Ctrl+C', () => {
    const { editor } = setup();

    type(editor, 'ceph -w');
    editor.feed('\r');
    type(editor, 'ls');
    editor.feed('\u0003');
    editor.start();

    expect(editor.value).toBe('');
  });

  it('counts a wide character as two cells', () => {
    expect(cellWidth('a')).toBe(1);
    expect(cellWidth('集')).toBe(2);
    expect(cellWidth('🚀')).toBe(2);
    expect(cellWidth('\u0301')).toBe(0);
  });

  it('puts the caret after wide characters where the terminal draws it', () => {
    const { editor, host } = setup(10);

    type(editor, '集群');
    vi.mocked(host.out).mockClear();
    editor.feed('\u001b[D'); // ← before "群": column 2 + 2

    expect(vi.mocked(host.out).mock.calls[0][0]).toBe(
      '\r\u001b[J$ 集群\r\u001b[4C',
    );
  });
});
