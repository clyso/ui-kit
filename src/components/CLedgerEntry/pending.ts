// The one row click waiting to open, across every ledger on the page: a
// later click anywhere (another row, a title) replaces it, so the last
// thing the reader clicked is what opens.
let pending: ReturnType<typeof setTimeout> | undefined;

/**
 * Runs `open` after `delay` ms, unless another click comes first. Returns the
 * click's token, for `cancel` to drop only this click.
 */
export function later(
  open: () => void,
  delay: number,
): ReturnType<typeof setTimeout> {
  clearTimeout(pending);
  pending = setTimeout(() => {
    pending = undefined;
    open();
  }, delay);

  return pending;
}

/**
 * Forgets the click waiting to open. With a token, only when that click is
 * still the one waiting: a newer click elsewhere is left alone.
 */
export function cancel(token?: ReturnType<typeof setTimeout>): void {
  if (token !== undefined && token !== pending) {
    return;
  }

  clearTimeout(pending);
  pending = undefined;
}
