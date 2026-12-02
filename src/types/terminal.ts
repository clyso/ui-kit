/** A colour a terminal's output carries: success, a warning, an error, a note, a quiet line. */
export const TERMINAL_TONES = ['ok', 'warn', 'error', 'info', 'dim'] as const;

export type TerminalTone = (typeof TERMINAL_TONES)[number];

/** One line in a terminal: a command typed at the prompt, or what it printed. */
export interface TerminalLine {
  /** A stable key, unique among the lines (`1` and `'1'` are two); left out, the line's place is its key. */
  id?: string | number;
  /** `command` is drawn after the prompt; `output` (the default) is printed text. */
  type?: 'command' | 'output';
  /**
   * The text, as a CLI prints it: ANSI colours (`\u001b[32m`) are drawn in
   * the design system's colours (green as `ok`, yellow `warn`, red `error`,
   * blue, cyan and magenta `info`, grey `dim`), and every other terminal code
   * acts as in a terminal — a carriage return rewrites the line, so a
   * progress bar shows its last state. A line break starts a new line.
   */
  text: string;
  /** The whole line's colour, over any in its text. */
  tone?: TerminalTone;
}

/** What a `run` handler gets besides the command. */
export interface TerminalRunContext {
  /** Aborted when the user presses Ctrl+C: stop the work. */
  signal: AbortSignal;
  /** Prints output while the command runs, as it arrives. */
  write(text: string): void;
}

/**
 * What a command printed when it ended: a string (line breaks start new
 * lines), the lines, or nothing.
 */
export type TerminalRunResult = string | (string | TerminalLine)[] | void;

/**
 * A command typed at an interactive terminal: print its output and return
 * when it is done. While its promise is pending the prompt waits.
 */
export type TerminalRunHandler = (
  command: string,
  context: TerminalRunContext,
) => TerminalRunResult | Promise<TerminalRunResult>;

/**
 * A live session on a server (a shell over a WebSocket): every key goes to
 * it, and it prints everything, the echo of typed keys too.
 */
export interface TerminalConnection {
  /** The user's keys and pastes, as a terminal sends them. */
  send(data: string): void;
  /** Starts the server's output; returns a function that stops it. */
  subscribe(write: (data: string) => void): () => void;
  /** The screen's size changed: tell the server's terminal. */
  resize?(cols: number, rows: number): void;
}

/** The words a terminal's tools say, for translation. */
export interface TerminalLabels {
  /** The search button and field: "Search the output". */
  search: string;
  /** The previous match. */
  previous: string;
  /** The next match. */
  next: string;
  /** Closes the search. */
  closeSearch: string;
  /** Where the match is among them: "3 of 12". */
  matches: (current: number, total: number) => string;
  /** The search found nothing. */
  noMatches: string;
  /** Copies the whole output. */
  copy: string;
  /** After copying. */
  copied: string;
  /** The browser refused the clipboard. */
  copyFailed: string;
  /** Saves the output as a file. */
  download: string;
  /** Clears the screen. */
  clear: string;
  /** Back to the newest output, shown once the user scrolled up. */
  latest: string;
  /**
   * How to leave a terminal that keeps Tab (a shell, completion): read
   * out with its input, and shown as keys while the keyboard is in it.
   */
  leave: string;
}
