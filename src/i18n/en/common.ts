/**
 * Words many components share, each in one meaning only: a component
 * whose word means something else (a toast's "Dismiss", not a dialog's
 * "Close") keeps it in its own section.
 */
export const common = {
  /** Closes a dialog, a drawer, a panel: the button with a cross. */
  close: 'Close',
  /** Empties a field or a selection. */
  clear: 'Clear',
  /** Leaves a dialog or a form without doing what it asks. */
  cancel: 'Cancel',
  /** Read out while something loads; shown beside a spinner. */
  loading: 'Loading',
  /** Shown for a moment after a copy button copied. */
  copied: 'Copied',
  /** Shown for a moment when the copy failed. */
  copyFailed: 'Couldn’t copy',
  /** Shows the rest of a cut list or text. */
  more: 'More',
  /** Folds back what `more` showed. */
  less: 'Less',
  /** Takes an item out of a list, a chip out of a field. */
  remove: 'Remove',
  /** Tries again after a failure. */
  retry: 'Retry',
};
