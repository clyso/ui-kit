import { tabbables } from './focus';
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
// A resize edge (a separator) is never where opening lands: with nothing
// else, null, and the dialog takes the focus itself.
export function dialogFocusDelegate(
  dialog: HTMLDialogElement,
): HTMLElement | null {
  const controls = tabbables(dialog).filter(
    (element) => element.getAttribute('role') !== 'separator',
  );

  return (
    controls.find((element) => element.hasAttribute('autofocus')) ??
    controls[0] ??
    null
  );
}
