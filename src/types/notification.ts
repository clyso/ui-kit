import type { RouteTo } from './route';

/**
 * What an event in the notification center is: its colour and icon. `error`
 * and `warning` are the Alerts tab, `mention` the Mentions tab.
 */
export const NOTIFICATION_TYPES = [
  'success',
  'info',
  'warning',
  'error',
  'mention',
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** One event in the notification center. */
export interface NotificationItem {
  /** Unique among the items; events carry it. */
  key: string | number;
  /** What kind of event: its colour, its icon and its tab. */
  type: NotificationType;
  /** What happened, in one line: "Quorum lost on frankfurt-1". */
  title: string;
  /** One line of detail under it: "2 of 5 monitors reachable". */
  description?: string;
  /** When it happened: a `Date`, epoch milliseconds or an ISO string. */
  time: Date | number | string;
  /** Seen already: no dot, a quieter title. */
  read?: boolean;
  /** A page of the app the row leads to: a `RouterLink`, no reload. */
  to?: RouteTo;
  /** Where the row leads elsewhere: a plain `<a href>`. */
  href?: string;
}

/** The notification center's tabs. */
export type NotificationFilter = 'all' | 'unread' | 'mentions' | 'alerts';

/** The words in the notification center, for translation. */
export interface NotificationLabels {
  /** The panel's heading, and the bell's accessible name. */
  title: string;
  /**
   * The bell's accessible name with unread events: `{count}` is replaced,
   * or a function of the count for plurals.
   */
  bellUnread: string | ((count: number) => string);
  /** The tab of every event. */
  all: string;
  /** The tab of the events not yet seen. */
  unread: string;
  /** The tab of the events that name the reader. */
  mentions: string;
  /** The tab of the errors and warnings. */
  alerts: string;
  /** The tag by the heading ("4 new"): `{count}` replaced, or a function. */
  newCount: string | ((count: number) => string);
  /** The head's button that marks every event seen. */
  markAllRead: string;
  /** Read for a row's dot. */
  unreadDot: string;
  /** The day heading of today's events. */
  today: string;
  /** The day heading of yesterday's events. */
  yesterday: string;
  /** The Unread tab with nothing left. */
  caughtUp: string;
  /** The line under `caughtUp`. */
  caughtUpDescription: string;
  /** Any other tab with nothing in it. */
  empty: string;
  /** Read while loading. */
  loading: string;
  /** The heading of events with no readable time, after the rest. */
  undated: string;
  /** Read before each row: what kind of event it is ("Error"). */
  types: Partial<Record<NotificationType, string>>;
}
