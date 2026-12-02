// The prompt of an interactive terminal: the line the user types at, with
// the keys a shell's line editor has. It knows nothing of xterm: it reads
// the terminal's input (`feed`) and writes escape codes to `out`.

/** What the editor needs from the terminal around it. */
export interface LineEditorHost {
  /** Writes text and escape codes to the screen. */
  out(data: string): void;
  /** The screen's width in columns, for a line longer than one row. */
  cols(): number;
  /** Enter on a line with text: the command, trimmed. */
  run(command: string): void;
  /** Ctrl+C at the prompt, or while a command runs. */
  interrupt(): void;
  /** Ctrl+L. */
  clear(): void;
  /** Tab: the whole commands that could finish what is typed before the caret. */
  complete?(input: string): string[];
}

const ESC = '\u001b';

// The keys a terminal sends, as xterm.js sends them.
const KEYS = {
  enter: ['\r', '\n'],
  backspace: ['\u007f', '\b'],
  delete: [`${ESC}[3~`],
  left: [`${ESC}[D`, `${ESC}OD`, '\u0002'],
  right: [`${ESC}[C`, `${ESC}OC`, '\u0006'],
  up: [`${ESC}[A`, `${ESC}OA`, '\u0010'],
  down: [`${ESC}[B`, `${ESC}OB`, '\u000e'],
  home: [`${ESC}[H`, `${ESC}OH`, `${ESC}[1~`, '\u0001'],
  end: [`${ESC}[F`, `${ESC}OF`, `${ESC}[4~`, '\u0005'],
  wordLeft: [`${ESC}b`, `${ESC}[1;5D`, `${ESC}[1;3D`],
  wordRight: [`${ESC}f`, `${ESC}[1;5C`, `${ESC}[1;3C`],
  interrupt: ['\u0003'],
  cancel: ['\u0007'],
  escape: [ESC],
  clear: ['\u000c'],
  killStart: ['\u0015'],
  killEnd: ['\u000b'],
  killWord: ['\u0017'],
  search: ['\u0012'],
  tab: ['\t'],
} as const;

type Key = keyof typeof KEYS;

function keyOf(data: string): Key | undefined {
  return (Object.keys(KEYS) as Key[]).find((key) =>
    (KEYS[key] as readonly string[]).includes(data),
  );
}

/**
 * How many screen cells a character takes: two for East Asian wide
 * characters and emoji, none for a combining mark, one for the rest.
 */
export function cellWidth(char: string): number {
  const code = char.codePointAt(0) ?? 0;

  if (
    (code >= 0x0300 && code <= 0x036f) ||
    (code >= 0x200b && code <= 0x200f) ||
    (code >= 0xfe00 && code <= 0xfe0f)
  ) {
    return 0;
  }

  if (
    (code >= 0x1100 && code <= 0x115f) ||
    (code >= 0x2e80 && code <= 0xa4cf && code !== 0x303f) ||
    (code >= 0xac00 && code <= 0xd7a3) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe30 && code <= 0xfe4f) ||
    (code >= 0xff00 && code <= 0xff60) ||
    (code >= 0xffe0 && code <= 0xffe6) ||
    (code >= 0x1f300 && code <= 0x1faff) ||
    (code >= 0x20000 && code <= 0x3fffd)
  ) {
    return 2;
  }

  return 1;
}

/** The screen width of a string, colour codes left out. */
export function textWidth(text: string): number {
  return Array.from(text.replace(new RegExp(`${ESC}\\[[0-9;]*m`, 'g'), ''))
    .map(cellWidth)
    .reduce((sum, width) => sum + width, 0);
}

// The longest start every candidate shares.
function commonStart(words: string[]): string {
  return words.reduce((shared, word) => {
    let at = 0;

    while (at < shared.length && shared[at] === word[at]) {
      at += 1;
    }

    return shared.slice(0, at);
  });
}

/** Ctrl+R: a search back through the commands run. */
interface HistorySearch {
  query: string;
  /** Where in `history` the shown match is; -1 for none. */
  at: number;
  /** The line as it was, for Ctrl+C or Ctrl+G to put back. */
  before: string[];
}

export class LineEditor {
  /** The characters typed, one per array entry (an emoji is one). */
  private chars: string[] = [];
  /** The caret, as an index into `chars`. */
  private pos = 0;
  /** The screen row of the caret, counted from the prompt's first row. */
  private row = 0;
  private history: string[] = [];
  /** How far back in `history` ↑ has gone; -1 is the line being typed. */
  private back = -1;
  private draft = '';
  /** Lines pasted after the first, run one by one as each ends. */
  private queue: string[] = [];
  /** Keys typed while a command runs, typed at the next prompt. */
  private typeahead = '';
  private search: HistorySearch | null = null;
  private active = false;

  constructor(
    private readonly host: LineEditorHost,
    /** The prompt as drawn, colour codes and all. */
    private prompt: string,
  ) {}

  get value(): string {
    return this.chars.join('');
  }

  /** Is the prompt on screen, waiting for a command? */
  get waiting(): boolean {
    return this.active;
  }

  setPrompt(prompt: string): void {
    this.prompt = prompt;

    if (this.active) {
      this.render();
    }
  }

  /** Draws a fresh prompt on a new line, empty or with `text` typed. */
  start(text = ''): void {
    this.chars = Array.from(text);
    this.pos = this.chars.length;
    this.row = 0;
    this.back = -1;
    this.search = null;
    this.active = true;
    this.render();

    const next = this.queue.shift();

    if (next !== undefined) {
      this.chars = Array.from(next);
      this.pos = this.chars.length;
      this.render();
      this.enter();

      return;
    }

    if (this.typeahead) {
      const typed = this.typeahead;

      this.typeahead = '';
      this.feed(typed);
    }
  }

  /** Takes the prompt off the screen, to print above it; `show` brings it back. */
  hide(): void {
    if (!this.active) {
      return;
    }

    this.host.out(`${this.up(this.row)}\r${ESC}[J`);
    this.row = 0;
  }

  /** Draws the prompt and the line again where `hide` left them. */
  show(): void {
    if (this.active) {
      this.row = 0;
      this.render();
    }
  }

  /** The screen changed width: the line wraps anew. */
  resized(): void {
    if (this.active) {
      this.row = this.layout().caret.row;
    }
  }

  /** The terminal's input: typed keys or pasted text. */
  feed(data: string): void {
    const key = keyOf(data);

    if (key === 'interrupt') {
      this.interrupt();

      return;
    }

    // While a command runs, keys wait for the next prompt, as in a shell.
    if (!this.active) {
      this.typeahead += data;

      return;
    }

    if (this.search) {
      this.searchKey(data, key);

      return;
    }

    if (key) {
      this.press(key);

      return;
    }

    // Any other escape sequence (F-keys, Alt+…) types nothing.
    if (data.startsWith(ESC)) {
      return;
    }

    this.paste(data);
  }

  private press(key: Key): void {
    switch (key) {
      case 'enter':
        this.enter();
        break;

      case 'backspace':
        if (this.pos > 0) {
          this.chars.splice(this.pos - 1, 1);
          this.pos -= 1;
          this.render();
        }

        break;

      case 'delete':
        if (this.pos < this.chars.length) {
          this.chars.splice(this.pos, 1);
          this.render();
        }

        break;

      case 'left':
        this.moveTo(this.pos - 1);
        break;

      case 'right':
        this.moveTo(this.pos + 1);
        break;

      case 'home':
        this.moveTo(0);
        break;

      case 'end':
        this.moveTo(this.chars.length);
        break;

      case 'wordLeft':
        this.moveTo(this.wordStart());
        break;

      case 'wordRight':
        this.moveTo(this.wordEnd());
        break;

      case 'up':
        this.recall(1);
        break;

      case 'down':
        this.recall(-1);
        break;

      case 'killStart':
        this.chars.splice(0, this.pos);
        this.pos = 0;
        this.render();
        break;

      case 'killEnd':
        this.chars.splice(this.pos);
        this.render();
        break;

      case 'killWord': {
        const start = this.wordStart();

        this.chars.splice(start, this.pos - start);
        this.pos = start;
        this.render();
        break;
      }

      case 'clear':
        this.host.clear();
        break;

      case 'tab':
        this.complete();
        break;

      case 'search':
        this.search = { query: '', at: -1, before: [...this.chars] };
        this.render();
        break;

      default:
        break;
    }
  }

  // ── Ctrl+R ──
  private searchKey(data: string, key: Key | undefined): void {
    const search = this.search;

    if (!search) {
      return;
    }

    if (key === 'search') {
      // Older matches for the same words.
      this.findMatch(search.at - 1);

      return;
    }

    if (key === 'backspace') {
      search.query = Array.from(search.query).slice(0, -1).join('');
      this.findMatch(this.history.length - 1);

      return;
    }

    if (key === 'cancel') {
      this.chars = search.before;
      this.pos = this.chars.length;
      this.search = null;
      this.render();

      return;
    }

    if (!key && !data.startsWith(ESC)) {
      search.query += Array.from(data)
        .filter((char) => char >= ' ')
        .join('');
      this.findMatch(this.history.length - 1);

      return;
    }

    // Any other key takes the match into the line, then acts on it:
    // Enter runs it, an arrow moves in it; Esc only takes it.
    this.search = null;
    this.render();

    if (key && key !== 'escape') {
      this.press(key);
    }
  }

  // The newest command at or before `from` holding the query.
  private findMatch(from: number): void {
    const search = this.search;

    if (!search) {
      return;
    }

    let at = Math.min(from, this.history.length - 1);

    while (at >= 0 && !this.history[at].includes(search.query)) {
      at -= 1;
    }

    // Nothing older: the last match stays.
    if (at >= 0 || search.at === -1) {
      search.at = at;
    }

    this.chars = Array.from(search.at >= 0 ? this.history[search.at] : '');
    this.pos = this.chars.length;
    this.render();
  }

  // Typed or pasted text. A paste of several lines runs them in turn, as a
  // shell does; a tab in it is a space.
  private paste(data: string): void {
    const [first, ...rest] = data.replace(/\t/g, ' ').split(/\r\n|\r|\n/);
    const printable = Array.from(first).filter((char) => char >= ' ');

    this.chars.splice(this.pos, 0, ...printable);
    this.pos += printable.length;

    if (rest.length === 0) {
      this.render();

      return;
    }

    // A trailing line break ends the last line: it runs too.
    this.queue.push(...rest.slice(0, rest.at(-1) === '' ? -1 : undefined));
    this.render();
    this.enter();
  }

  private enter(): void {
    const command = this.value.trim();

    this.moveTo(this.chars.length);
    this.host.out('\r\n');
    this.active = false;
    this.row = 0;

    if (!command) {
      this.start();

      return;
    }

    if (this.history.at(-1) !== command) {
      this.history.push(command);
    }

    this.host.run(command);
  }

  private interrupt(): void {
    this.queue = [];
    this.typeahead = '';

    if (this.active) {
      this.search = null;
      this.pos = this.chars.length;
      this.render();
      this.host.out('^C\r\n');
      this.active = false;
      this.host.interrupt();
      this.start();
    } else {
      this.host.interrupt();
    }
  }

  private recall(step: 1 | -1): void {
    if (!this.history.length) {
      return;
    }

    if (this.back === -1) {
      this.draft = this.value;
    }

    const back = Math.min(
      this.history.length - 1,
      Math.max(-1, this.back + step),
    );

    if (back === this.back) {
      return;
    }

    this.back = back;
    this.chars = Array.from(
      back === -1 ? this.draft : this.history[this.history.length - 1 - back],
    );
    this.pos = this.chars.length;
    this.render();
  }

  private complete(): void {
    const before = this.chars.slice(0, this.pos).join('');
    const options = this.host.complete?.(before) ?? [];

    if (options.length === 0) {
      return;
    }

    const shared = options.length === 1 ? options[0] : commonStart(options);
    // A candidate is the whole input it finishes; one alone gets a space.
    const filled = options.length === 1 ? `${shared} ` : shared;

    if (filled.length > before.length && filled.startsWith(before)) {
      const added = Array.from(filled.slice(before.length));

      this.chars.splice(this.pos, 0, ...added);
      this.pos += added.length;
      this.render();

      return;
    }

    if (options.length > 1) {
      // Nothing more in common: the choices under the line, then the line.
      this.moveTo(this.chars.length);
      this.host.out(`\r\n${options.join('  ')}\r\n`);
      this.row = 0;
      this.render();
    }
  }

  private wordStart(): number {
    let at = this.pos;

    while (at > 0 && this.chars[at - 1] === ' ') {
      at -= 1;
    }

    while (at > 0 && this.chars[at - 1] !== ' ') {
      at -= 1;
    }

    return at;
  }

  private wordEnd(): number {
    let at = this.pos;

    while (at < this.chars.length && this.chars[at] === ' ') {
      at += 1;
    }

    while (at < this.chars.length && this.chars[at] !== ' ') {
      at += 1;
    }

    return at;
  }

  private moveTo(pos: number): void {
    const next = Math.min(this.chars.length, Math.max(0, pos));

    if (next !== this.pos) {
      this.pos = next;
      this.render();
    }
  }

  private up(rows: number): string {
    return rows > 0 ? `${ESC}[${rows}A` : '';
  }

  // What is drawn before the line: the prompt, or Ctrl+R's search.
  private lead(): string {
    if (!this.search) {
      return this.prompt;
    }

    const failed = this.search.at === -1 && this.search.query !== '';

    return `(${failed ? 'failed ' : ''}reverse-i-search)\`${this.search.query}': `;
  }

  // Where the caret and the line's end fall on screen, as the terminal
  // lays them out: a wide character that does not fit at a row's end goes
  // to the next row.
  private layout(): {
    caret: { row: number; col: number };
    end: { row: number; edge: boolean };
  } {
    const cols = Math.max(1, this.host.cols());
    const leadWidth = textWidth(this.lead());
    let row = Math.floor(leadWidth / cols);
    let col = leadWidth % cols;
    let edge = leadWidth > 0 && col === 0;
    let caret = { row, col };

    this.chars.forEach((char, index) => {
      const width = cellWidth(char);

      if (width === 2 && col === cols - 1) {
        row += 1;
        col = 0;
      }

      if (index === this.pos) {
        caret = { row, col };
      }

      col += width;
      edge = false;

      if (col >= cols) {
        row += 1;
        col = 0;
        edge = true;
      }
    });

    if (this.pos >= this.chars.length) {
      caret = { row, col };
    }

    // The cursor waits at the edge of a full row until the next character:
    // the row it is drawn on is the one before.
    return { caret, end: { row: edge ? row - 1 : row, edge } };
  }

  // The prompt and the line drawn again from the prompt's first row, the
  // caret put back: simple and right for a line over several rows.
  private render(): void {
    const { caret, end } = this.layout();
    let out = `${this.up(this.row)}\r${ESC}[J${this.lead()}${this.value}`;
    let endRow = end.row;

    // A line that fills its last row exactly leaves the cursor waiting at
    // the edge: a line break puts it at the start of the next row.
    if (end.edge) {
      out += '\r\n';
      endRow += 1;
    }

    out +=
      this.up(endRow - caret.row) +
      '\r' +
      (caret.col > 0 ? `${ESC}[${caret.col}C` : '');
    this.row = caret.row;
    this.host.out(out);
  }
}
