/** A colour a terminal's output carries: success, a warning, an error, a note, a quiet line. */
export const TERMINAL_TONES = ['ok', 'warn', 'error', 'info', 'dim'] as const;

export type TerminalTone = (typeof TERMINAL_TONES)[number];

/** One line in a terminal: a command typed at the prompt, or what it printed. */
export interface TerminalLine {
  /** A stable key, unique among the lines (`1` and `'1'` are two); left out, the line's place is its key. */
  id?: string | number;
  /** `command` is drawn after the prompt; `output` (the default) is printed text. */
  kind?: 'command' | 'output';
  /**
   * The text. ANSI colour codes in it (`\u001b[32m`) are drawn in the design
   * system's colours: green as `ok`, yellow `warn`, red `error`, blue and
   * cyan `info`, grey and faint `dim`; other escape codes are dropped. A
   * carriage return, a backspace, erasing (`\u001b[K`) and column moves act
   * as in a terminal, so a progress bar shows its last state. A line break
   * in it starts a new line.
   */
  text: string;
  /** The whole line's colour, over any in its text. */
  tone?: TerminalTone;
}
