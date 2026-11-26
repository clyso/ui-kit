import { tabbables } from './focus';
// The kit's panels that open from a trigger: a popover, a menu, a select's
// or a tree select's list, a date picker's panel.
const PANELS =
  '.c-popover, .c-dropdown, .c-select__list, .c-tree-select__panel, .c-dtp__panel';

/**
 * Everything the kit floats over the page: the panels, a tooltip and the
 * toasts. One of them over an anchor for a moment does not hide another.
 */
export const FLOATING = `${PANELS}, .c-tooltip, .c-toast-host`;

// Something already has the page: a modal or a drawer open (not one fading
// out), or a panel. A global key (⌘K, ?) waits for it.
const HOLDING = `dialog[open]:not(.c-modal--leaving):not(.c-drawer--leaving), ${PANELS}`;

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

// The order modal dialogs were opened in: the browser draws the last on top,
// whatever their place in the page. A toast goes into the top one.
let opened = 0;

/** Opens a dialog as modal and records it as the one on top. */
export function showModalOnTop(
  dialog: HTMLDialogElement | null | undefined,
): void {
  if (!dialog) {
    return;
  }

  dialog.showModal();
  dialog.dataset.openedAt = String(opened++);
}

/** The open modal dialog drawn on top: the last opened. */
export function topModalDialog(): HTMLDialogElement | undefined {
  let top: HTMLDialogElement | undefined;
  let topAt = -Infinity;

  for (const dialog of document.querySelectorAll('dialog')) {
    if (!dialog.matches(':modal')) {
      continue;
    }

    // One the kit did not open has no mark: the page's order decides.
    const at = Number(dialog.dataset.openedAt ?? -1);

    if (at >= topAt) {
      top = dialog;
      topAt = at;
    }
  }

  return top;
}

/**
 * A press on a toast: it sits apart from the page, so it is not a click
 * outside an open panel, a menu or a sheet, which stay open.
 */
export function isOnToast(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('.c-toast-host') !== null;
}

/**
 * What has the page now: the modal dialog on top, else an open drawer that
 * holds the focus as one (a phone's menu, `aria-modal`), else the page.
 */
export function modalLayer(): ParentNode {
  return (
    topModalDialog() ??
    document.querySelector('[aria-modal="true"]:not(dialog)') ??
    document
  );
}
