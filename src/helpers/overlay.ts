// Something already has the page: a modal or a drawer open (not one fading
// out), a popover's panel, a menu, a select's list or
// a date picker's panel. A global key (⌘K, ?) waits for it.
const HOLDING =
  'dialog[open]:not(.c-modal--leaving):not(.c-drawer--leaving), .c-popover, .c-dropdown, .c-select__list, .c-dtp__panel';

export function isPageHeld(): boolean {
  return (
    typeof document !== 'undefined' && document.querySelector(HOLDING) !== null
  );
}

// What `showModal()` focuses in a dialog: the first `autofocus` control,
// else the first control. For a dialog whose body is drawn after it opened.
const FOCUSABLE =
  'button, [href], input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

export function dialogFocusDelegate(
  dialog: HTMLDialogElement,
): HTMLElement | null {
  const controls = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) =>
      !element.matches(':disabled') &&
      element.tabIndex >= 0 &&
      !element.closest('[hidden], [inert]'),
  );

  return (
    controls.find((element) => element.hasAttribute('autofocus')) ??
    controls[0] ??
    null
  );
}
