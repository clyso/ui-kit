/** The colours a terminal line can have: `ok` for success, `warn`, `error`, `info` for a note, and `dim` for a quiet line. */
export const TERMINAL_TONES = ['ok', 'warn', 'error', 'info', 'dim'] as const;

export type TerminalTone = (typeof TERMINAL_TONES)[number];

/** One line in a terminal: a command typed at the prompt, or output that a command printed. */
export interface TerminalLine {
  /**
   * A stable key, unique among the lines (`1` and `'1'` count as different
   * keys). If you leave it out, the line's position is used.
   */
  id?: string | number;
  /** `command` shows the text after the prompt, as a typed command. `output` (the default) shows it as printed text. */
  type?: 'command' | 'output';
  /**
   * The text, exactly as a CLI prints it. ANSI colours (`\u001b[32m`) are
   * shown in the design system's colours: green as `ok`, yellow as `warn`,
   * red as `error`, blue, cyan and magenta as `info`, and grey as `dim`.
   * Every other terminal code works as in a real terminal. For example, a
   * carriage return rewrites the line, so a progress bar shows its last
   * state. A line break starts a new line.
   */
  text: string;
  /** A colour for the whole line. It overrides any colours in the text. */
  tone?: TerminalTone;
}

/** The second argument of a `run` handler, passed with the command. */
export interface TerminalRunContext {
  /** Aborted when the user presses Ctrl+C. Stop the command's work when it fires. */
  signal: AbortSignal;
  /** Prints output while the command is still running, as it arrives. */
  write(text: string): void;
}

/**
 * What a `run` handler returns when the command ends: a string (each line
 * break starts a new line), an array of lines, or nothing.
 */
export type TerminalRunResult = string | (string | TerminalLine)[] | void;

/**
 * Runs a command the user typed in an interactive terminal and returns its
 * output when it is done. If it returns a promise, the prompt comes back
 * only when the promise settles.
 */
export type TerminalRunHandler = (
  command: string,
  context: TerminalRunContext,
) => TerminalRunResult | Promise<TerminalRunResult>;

/**
 * A live session on a server, such as a shell over a WebSocket. Every key
 * the user presses goes to the server, and the terminal prints everything
 * the server sends back, including the echo of the typed keys.
 */
export interface TerminalConnection {
  /** Sends the user's keys and pasted text to the server, encoded as a terminal sends them. */
  send(data: string): void;
  /** Starts passing the server's output to `write`. Returns a function that stops it. */
  subscribe(write: (data: string) => void): () => void;
  /** Called when the terminal's size changes, in columns and lines. Pass the new size to the server. */
  resize?(cols: number, rows: number): void;
}

/** The texts of a terminal's tools, given through its `labels` prop. Each text you give replaces the locale's one. */
export interface TerminalLabels {
  /** The label of the search button and field: "Search the output". */
  search: string;
  /** The button that goes to the previous match. */
  previous: string;
  /** The button that goes to the next match. */
  next: string;
  /** The button that closes the search. */
  closeSearch: string;
  /** The current match and the number of matches: "3 of 12". */
  matches: (current: number, total: number) => string;
  /** Shown when the search finds nothing. */
  noMatches: string;
  /** The button that copies the whole output. */
  copy: string;
  /** Shown after the output was copied. */
  copied: string;
  /** Shown when the browser did not allow copying to the clipboard. */
  copyFailed: string;
  /** The button that saves the output as a file. */
  download: string;
  /** The button that clears the screen. */
  clear: string;
  /** The button that scrolls back to the newest output. It appears after the user scrolls up. */
  latest: string;
  /**
   * Explains how to move the focus out of a terminal that uses Tab itself
   * (a shell, or completion). A screen reader reads it with the input, and
   * it is shown as keys while the terminal has the keyboard focus.
   */
  leave: string;
}
