import type { RouteTo } from './route';

/**
 * The kind of an event in the notification center. It sets the colour and the
 * icon. `error` and `warning` events are listed in the Alerts tab, `mention`
 * events in the Mentions tab.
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
  /** A unique ID of the event. The `read` event passes these keys. */
  key: string | number;
  /** The kind of event. It sets the colour, the icon and the tab. */
  type: NotificationType;
  /** What happened, in one line, such as "Quorum lost on frankfurt-1". */
  title: string;
  /**
   * One line of detail under the title, such as "2 of 5 monitors reachable".
   */
  description?: string;
  /**
   * When it happened: a `Date`, a number of milliseconds since 1970 (epoch), or
   * an ISO string.
   */
  time: Date | number | string;
  /** The user has already seen it: the row has no dot and a quieter title. */
  read?: boolean;
  /**
   * A page of the app that the row opens, through a `RouterLink` (no page
   * reload).
   */
  to?: RouteTo;
  /** A link outside the app that the row opens, as a plain `<a href>`. */
  href?: string;
}

/** The tabs of the notification center. */
export type NotificationFilter = 'all' | 'unread' | 'mentions' | 'alerts';

/**
 * The texts of the notification center, set through its `labels`. Each one
 * replaces the locale's text.
 */
export interface NotificationLabels {
  /** The heading of the panel, also used as the accessible name of the bell. */
  title: string;
  /**
   * The accessible name of the bell when there are unread events. `{count}` is
   * replaced with the number; or pass a function of the count, for plural
   * forms.
   */
  bellUnread: string | ((count: number) => string);
  /** The tab with all events. */
  all: string;
  /** The tab with the events the user has not seen yet. */
  unread: string;
  /** The tab with the events that mention the user. */
  mentions: string;
  /** The tab with the errors and warnings. */
  alerts: string;
  /**
   * The tag next to the heading ("4 new"). `{count}` is replaced with the
   * number; or pass a function of the count.
   */
  newCount: string | ((count: number) => string);
  /** The button at the top that marks all events as seen. */
  markAllRead: string;
  /** What screen readers say for the unread dot of a row. */
  unreadDot: string;
  /** The heading above today's events. */
  today: string;
  /** The heading above yesterday's events. */
  yesterday: string;
  /** The title shown in the Unread tab when nothing is left. */
  caughtUp: string;
  /** The line under `caughtUp`. */
  caughtUpDescription: string;
  /** The title shown in any other tab when it is empty. */
  empty: string;
  /** What screen readers say while the events are loading. */
  loading: string;
  /**
   * The heading of events whose time cannot be read; they are listed after the
   * rest.
   */
  undated: string;
  /** What screen readers say before each row: the kind of event ("Error"). */
  types: Partial<Record<NotificationType, string>>;
}
