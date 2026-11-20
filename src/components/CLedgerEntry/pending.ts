// The one row click waiting to open, across every ledger on the page: a
// later click anywhere (another row, a title) replaces it, so the last
// thing the reader clicked is what opens.
let pending: ReturnType<typeof setTimeout> | undefined;

/** Runs `open` after `delay` ms, unless another click comes first. */
export function later(open: () => void, delay: number): void {
  clearTimeout(pending);
  pending = setTimeout(() => {
    pending = undefined;
    open();
  }, delay);
}

/** Forgets the click waiting to open. */
export function cancel(): void {
  clearTimeout(pending);
  pending = undefined;
}
