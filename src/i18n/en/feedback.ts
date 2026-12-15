/**
 * A word with a count in it: the count as the component writes it, and the
 * number itself, for a language whose word changes with it (`plural`).
 */
type Counted = (shown: string, count: number) => string;

// English needs only the written count; the type keeps the number for the
// languages that do.
const counted = (word: Counted): Counted => word;

/**
 * The feedback components' words, a section each. The words they share
 * with other components ("Close", "Cancel", "Loading", "Copied") are in
 * `common`.
 */
export const feedback = {
  alert: {
    /** The alert's close button (a cross), read out: it folds the alert away. */
    dismiss: 'Dismiss',
  },
  toast: {
    /** The toast's close button (a cross), read out: it takes the toast away. */
    dismiss: 'Dismiss',
  },
  progress: {
    /**
     * Read out as the value of a bar cut into steps: the steps filled and
     * how many there are ("Step 3 of 5").
     */
    step: (step: string, steps: string) => `Step ${step} of ${steps}`,
    /** Read out after the percentage of a bar whose work ended well. */
    success: 'Done',
    /** Read out after the percentage of a bar whose work ended with a warning. */
    warning: 'Warning',
    /** Read out after the percentage of a bar whose work failed. */
    error: 'Failed',
  },
  dialog: {
    /** The confirm button of a dialog that asks, when the app gave no verb. */
    confirm: 'Confirm',
    /** The one button of a dialog that only tells. */
    ok: 'OK',
    /**
     * Above the field where the user types a resource's name to confirm an
     * action that cannot be undone.
     */
    confirmName: 'Type the name to confirm',
  },
  popconfirm: {
    /** The confirm button of the small question by a button, when the app gave no verb. */
    confirm: 'Confirm',
  },
  drawer: {
    /** Read out for the drawer's edge that is dragged to make it wider. */
    resize: 'Resize',
  },
  notificationCenter: {
    /** The panel's heading, and the bell's name when nothing is unread. */
    title: 'Notifications',
    /**
     * The bell's name, read out, with unread events: the count written as
     * a number ("Notifications, 3 unread").
     */
    bellUnread: counted((shown) => `Notifications, ${shown} unread`),
    /** The tab of every event. */
    all: 'All',
    /** The tab of the events not yet seen. */
    unread: 'Unread',
    /** The tab of the events that name the reader. */
    mentions: 'Mentions',
    /** The tab of the errors and warnings. */
    alerts: 'Alerts',
    /** The tag by the heading: how many events are unread ("4 new"). */
    newCount: counted((shown) => `${shown} new`),
    /** The head's button that marks every event seen. */
    markAllRead: 'Mark all read',
    /** Read out for the dot on an unread row. */
    unreadDot: 'Unread',
    /** The day heading over today's events. */
    today: 'Today',
    /** The day heading over yesterday's events. */
    yesterday: 'Yesterday',
    /** The title of the empty Unread tab. */
    caughtUp: 'You’re all caught up',
    /** The line under `caughtUp`. */
    caughtUpDescription: 'Nothing has happened since you last checked.',
    /** The title of any other tab with nothing in it. */
    empty: 'Nothing here yet',
    /** Read out while the events load. */
    loading: 'Loading notifications',
    /** The heading of the events with no readable time, after the rest. */
    undated: 'No date',
    /** Read out before each row: what kind of event it is. */
    types: {
      success: 'Success',
      info: 'Information',
      warning: 'Warning',
      error: 'Error',
      mention: 'Mention',
    },
  },
  copyAs: {
    /** The button's text: it opens the list of formats to copy the code in. */
    label: 'Copy as',
  },
  ledger: {
    /** The filter's choice for every entry. */
    all: 'All',
    /**
     * The filter's choice for destructive actions, and a destructive
     * entry's class as a screen reader hears it.
     */
    destructive: 'Destructive',
    /** The filter's choice for high-impact config changes. */
    config: 'Config',
    /** The filter's choice for automation. */
    bots: 'Bots',
    /** Read out as the name of the filter. */
    filter: 'Show',
    /** The title in place of the entries when none match. */
    empty: 'Nothing recorded',
    /** After a bot's name in an entry, so it is never taken for a person. */
    bot: 'bot',
    /** A high-impact entry's class as a screen reader hears it. */
    high: 'High impact',
    /** A routine entry's class as a screen reader hears it. */
    routine: 'Routine',
  },
  shortcutOverlay: {
    /** The heading of the list of keyboard shortcuts. */
    title: 'Keyboard shortcuts',
    /** In the foot: how many shortcuts the list holds ("17 shortcuts"). */
    count: (shown: string, count: number) =>
      count === 1 ? `${shown} shortcut` : `${shown} shortcuts`,
  },
};
