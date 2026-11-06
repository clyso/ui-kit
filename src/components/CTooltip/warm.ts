// Shared by every tooltip on the page: moving on from a tooltip just
// closed shows the next one at once, so a row of icon buttons reads one
// label after another.
export const warm = { closedAt: 0 };

export const WARM_MS = 300;

/** Elements that take the focus by themselves. */
export const NATIVE_CONTROL = 'a[href], button, input, select, textarea';

/** What inside a trigger takes the focus: a disabled button does not. */
export const FOCUSABLE_INSIDE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
