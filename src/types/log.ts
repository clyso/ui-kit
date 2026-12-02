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

/**
 * The words the log viewer says, for translation, through its `labels`.
 * The functions build the count; they get plain numbers to format.
 */
export interface LogViewerLabels {
  /** In the head while lines load, and while older lines are fetched: "Loading…". */
  loading: string;
  /** The count: "12,448 lines". */
  count: (total: number) => string;
  /** The count while the filter or the search hides lines: "3 of 12,448 lines". */
  countFiltered: (shown: number, total: number) => string;
  /** Accessible name of the level filter: "Log level". */
  levelFilter: string;
  /** The filter's option for every line: "all". */
  all: string;
  /** The filter's option for `debug` lines: "debug". */
  debug: string;
  /** The filter's option for `info` lines: "info". */
  info: string;
  /** The filter's option for `warn` lines: "warn". */
  warn: string;
  /** The filter's option for `error` lines: "error". */
  error: string;
  /** The search field's placeholder and accessible name: "Search the log". */
  search: string;
  /** Beside the dot while the view follows the newest line: "tailing". */
  tailing: string;
  /** The button back to the newest line: "Latest". */
  latest: string;
  /** In the body when the filter or the search leaves no line: "No lines match.". */
  noMatch: string;
  /** In the body when there are no lines: "No lines yet.". */
  empty: string;
}
