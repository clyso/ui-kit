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
