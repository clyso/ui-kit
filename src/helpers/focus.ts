/** What can take the keyboard's focus, before the checks in `isTabbable`. */
export const FOCUSABLE =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Whether Tab can reach `element`: enabled, in the order, and drawn. */
export function isTabbable(element: HTMLElement): boolean {
  return (
    !element.matches(':disabled') &&
    element.tabIndex >= 0 &&
    !element.closest('[hidden], [inert]') &&
    (element.checkVisibility?.() ?? true)
  );
}

/** The controls Tab reaches inside `root`, in the page's order. */
export function tabbables(root: ParentNode): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isTabbable);
}

/**
 * Before `leaving` goes from the page with the focus inside it (an alert
 * or a toast closed from the keyboard), the focus moves to the next control
 * after it, or the one before: never to the start of the page. Within
 * `scope` when a modal layer has the page (a toast closed over a phone's
 * menu drawer keeps the focus in the drawer).
 */
export function keepFocusPast(
  leaving: Element | null | undefined,
  scope: ParentNode = document,
): void {
  const active = document.activeElement;

  if (
    !leaving ||
    !(active instanceof HTMLElement) ||
    !leaving.contains(active)
  ) {
    return;
  }

  const outside = tabbables(scope).filter(
    (element) => !leaving.contains(element),
  );
  const after = outside.find(
    (element) =>
      leaving.compareDocumentPosition(element) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  );
  const before = outside
    .reverse()
    .find(
      (element) =>
        leaving.compareDocumentPosition(element) &
        Node.DOCUMENT_POSITION_PRECEDING,
    );

  (after ?? before)?.focus({ preventScroll: true });
}
