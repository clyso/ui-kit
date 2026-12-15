/** The levels a log line can have, from least to most important. A row is coloured only by its level. */
export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const;

export type LogLevel = (typeof LOG_LEVELS)[number];

/** One line of a log. */
export interface LogLine {
  /** A stable, unique key for the line. If you leave it out, the line's position is used. */
  id?: string | number;
  /**
   * When the line was written. A string is shown as it is. A `Date` or a
   * number of epoch milliseconds is shown in local time as `14:08:22.184`,
   * or as the viewer's `format` returns it.
   */
  time?: string | number | Date;
  /** The line's level. If you leave it out, the level column of this line stays empty. */
  level?: LogLevel;
  /** What wrote the line: a daemon, a worker or a host (`osd.12`, `worker-3`). */
  source?: string;
  /** The text of the line. */
  message: string;
}

/** The value of the level filter: one level, or `all` for every line. */
export type LogLevelFilter = LogLevel | 'all';

/**
 * The texts of the log viewer, given through its `labels` prop. Each text
 * you give replaces the locale's one. The two functions build the count
 * text; they receive plain numbers and should format them.
 */
export interface LogViewerLabels {
  /** Shown in the head while lines load, including older lines: "Loading…". */
  loading: string;
  /** The number of lines: "12,448 lines". */
  count: (total: number) => string;
  /** The count while the filter or the search hides some lines: "3 of 12,448 lines". */
  countFiltered: (shown: number, total: number) => string;
  /** The name a screen reader announces for the level filter: "Log level". */
  levelFilter: string;
  /** The filter option that shows every line: "all". */
  all: string;
  /** The filter option for `debug` lines: "debug". */
  debug: string;
  /** The filter option for `info` lines: "info". */
  info: string;
  /** The filter option for `warn` lines: "warn". */
  warn: string;
  /** The filter option for `error` lines: "error". */
  error: string;
  /** The placeholder of the search field, also its name for screen readers: "Search the log". */
  search: string;
  /** Shown beside a dot while the view follows the newest line: "tailing". */
  tailing: string;
  /** The button that scrolls back to the newest line: "Latest". */
  latest: string;
  /** The empty state when no line matches the filter or the search: "No lines match.". */
  noMatch: string;
  /** The empty state when there are no lines: "No lines yet.". */
  empty: string;
}
