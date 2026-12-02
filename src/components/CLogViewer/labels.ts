import type { LogViewerLabels } from '../../types/log';

/** The log viewer's words in English, each replaced by its `labels`. */
export const LOG_VIEWER_LABELS: LogViewerLabels = {
  loading: 'Loading…',
  count: (total) =>
    `${total.toLocaleString('en')} ${total === 1 ? 'line' : 'lines'}`,
  countFiltered: (shown, total) =>
    `${shown.toLocaleString('en')} of ${total.toLocaleString('en')} ${total === 1 ? 'line' : 'lines'}`,
  levelFilter: 'Log level',
  all: 'all',
  debug: 'debug',
  info: 'info',
  warn: 'warn',
  error: 'error',
  search: 'Search the log',
  tailing: 'tailing',
  latest: 'Latest',
  noMatch: 'No lines match.',
  empty: 'No lines yet.',
};
