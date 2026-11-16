/** How loud a log line is. The level is the only colour in a row. */
export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

/** One line of a log. */
export interface LogLine {
  /** A stable key; left out, the line's place is its key. */
  id?: string | number;
  /**
   * When it happened. A string is shown as it is; a `Date` or epoch
   * milliseconds as the local `14:08:22.184`, or by the viewer's `format`.
   */
  time?: string | number | Date;
  /** Its level; left out, the line has no level column of its own. */
  level?: LogLevel;
  /** What wrote it: a daemon, a worker, a host (`osd.12`, `worker-3`). */
  source?: string;
  /** The text. */
  message: string;
}

/** The level filter: one level, or every line. */
export type LogLevelFilter = LogLevel | 'all';
