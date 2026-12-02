import { onBeforeUnmount } from 'vue';

// Overlays open at once (a dialog over a dialog): the page scrolls again
// only when the last one lets go.
let held = 0;
let saved: { overflow: string; paddingRight: string } | undefined;

function apply(): void {
  const root = document.documentElement;

  if (held > 0 && !saved) {
    // The scrollbar goes with the scroll; padding in its place keeps the
    // page from shifting sideways.
    const scrollbar = window.innerWidth - root.clientWidth;

    saved = {
      overflow: root.style.overflow,
      paddingRight: root.style.paddingRight,
    };
    root.style.overflow = 'hidden';

    if (scrollbar > 0) {
      root.style.paddingRight = `${scrollbar}px`;
    }
  } else if (held === 0 && saved) {
    root.style.overflow = saved.overflow;
    root.style.paddingRight = saved.paddingRight;
    saved = undefined;
  }
}

/**
 * Keeps the page under an overlay from scrolling while the overlay is
 * open. Each component holds the lock at most once, and lets go of it when
 * it unmounts.
 */
export function useScrollLock() {
  let holding = false;

  function lock(): void {
    if (!holding && typeof document !== 'undefined') {
      holding = true;
      held += 1;
      apply();
    }
  }

  function unlock(): void {
    if (holding) {
      holding = false;
      held -= 1;
      apply();
    }
  }

  onBeforeUnmount(unlock);

  return { lock, unlock };
}
