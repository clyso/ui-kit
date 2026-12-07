import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ComputedRef,
  type Ref,
} from 'vue';

/**
 * Whether `loading` is a first load: the block has not yet been on screen
 * without it since it mounted, so a skeleton stands in for what is not
 * there. Once it has, `loading` is a refresh: what is shown stays, under
 * the busy overlay, and the block keeps its height.
 *
 * On screen means `loading` went from on to off, or stayed off for a frame
 * after the mount: a fetch an app starts as it mounts (`onMounted`) still
 * gets the skeleton, not an empty block under a spinner.
 */
export function useFirstLoad(loading: () => boolean): ComputedRef<boolean> {
  const shown = ref(false);
  let frame = 0;

  watch(loading, (now, was) => {
    if (was && !now) {
      shown.value = true;
    }
  });

  onMounted(() => {
    if (typeof requestAnimationFrame === 'undefined') {
      return;
    }

    frame = requestAnimationFrame(() => {
      frame = 0;

      if (!loading()) {
        shown.value = true;
      }
    });
  });

  onBeforeUnmount(() => {
    if (frame) {
      cancelAnimationFrame(frame);
    }
  });

  return computed(() => loading() && !shown.value);
}

/** Once shown, the overlay stays at least this long: a flash reads as a glitch. */
export const LOADING_MIN_SHOWN = 300;

/**
 * Whether a busy overlay is drawn: `busy` turning on shows it only after
 * `delay` ms, so a fast answer never flashes; once shown it stays at least
 * `LOADING_MIN_SHOWN` ms, so a slow one does not flicker on its way out.
 */
export function useDelayedShow(
  busy: () => boolean,
  delay: () => number,
): Ref<boolean> {
  const shown = ref(false);
  let showTimer: ReturnType<typeof setTimeout> | undefined;
  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  // When the current wait began, so a new `delay` counts from it.
  let busySince: number | undefined;
  let shownAt = 0;
  // Rendered on a server: drawn as it stands, with no timer, which nothing
  // would clear (a server never unmounts).
  const onServer = typeof window === 'undefined';

  function show(): void {
    showTimer = undefined;
    shown.value = true;
    shownAt = Date.now();
  }

  function hide(): void {
    hideTimer = undefined;
    shown.value = false;
  }

  function clear(): void {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    showTimer = undefined;
    hideTimer = undefined;
  }

  watch(
    [busy, delay],
    ([now, wanted]) => {
      clear();

      if (now) {
        busySince ??= Date.now();

        if (shown.value) {
          return;
        }

        // Re-armed with what is left when `delay` changes mid-wait.
        const wait =
          Math.max(0, Number(wanted) || 0) - (Date.now() - busySince);

        if (wait <= 0) {
          show();
        } else if (!onServer) {
          showTimer = setTimeout(show, wait);
        }

        return;
      }

      busySince = undefined;

      if (shown.value) {
        const left = LOADING_MIN_SHOWN - (Date.now() - shownAt);

        if (left <= 0) {
          hide();
        } else if (!onServer) {
          hideTimer = setTimeout(hide, left);
        }
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(clear);

  return shown;
}

// What each holder keeps the focus for, across every busy block, so a busy
// block round another takes over its hold, and hands it back.
const heldFor = new WeakMap<HTMLElement, HTMLElement>();
const blurHandlers = new WeakMap<HTMLElement, () => void>();

interface Region {
  content: Ref<HTMLElement | null | undefined>;
  holder: Ref<HTMLElement | null | undefined>;
}

// The blocks whose overlay is drawn now.
const shownRegions = new Set<Region>();

/** The holder lets go: not focusable, nothing kept for it. */
function release(holder: HTMLElement): void {
  heldFor.delete(holder);
  holder.removeAttribute('tabindex');

  const onBlur = blurHandlers.get(holder);

  if (onBlur) {
    holder.removeEventListener('blur', onBlur);
    blurHandlers.delete(holder);
  }
}

function hold(holder: HTMLElement, target: HTMLElement): void {
  heldFor.set(holder, target);
  holder.setAttribute('tabindex', '-1');

  if (!blurHandlers.has(holder)) {
    // The focus left in this window (a click on the page, Tab): the user
    // moved on, so nothing is given back. Switching windows is no move.
    const onBlur = (): void => {
      if (document.hasFocus()) {
        release(holder);
      }
    };

    blurHandlers.set(holder, onBlur);
    holder.addEventListener('blur', onBlur);
  }

  holder.focus({ preventScroll: true });
}

/**
 * Content made inert drops the focus to the page. While `shown`, a focus
 * inside `content` moves to `holder` (an element outside it, focusable
 * meanwhile), and comes back when the overlay goes, if the user did not
 * move it meanwhile. What had it gone, the holder keeps it.
 */
export function useHeldFocus(
  shown: Ref<boolean>,
  content: Ref<HTMLElement | null | undefined>,
  holder: Ref<HTMLElement | null | undefined>,
): void {
  const region: Region = { content, holder };

  watch(
    shown,
    (now) => {
      if (typeof document === 'undefined') {
        return;
      }

      const box = holder.value;

      if (now) {
        shownRegions.add(region);

        const active = document.activeElement;

        if (
          box &&
          active instanceof HTMLElement &&
          content.value?.contains(active)
        ) {
          // A busy block inside held it: take over what it held.
          const target = heldFor.get(active) ?? active;

          if (heldFor.has(active)) {
            release(active);
          }

          hold(box, target);
        }

        return;
      }

      shownRegions.delete(region);

      const back = box ? heldFor.get(box) : undefined;

      if (!box || !back) {
        return;
      }

      // After the update: the content is inert until then.
      void nextTick(() => {
        if (heldFor.get(box) !== back) {
          return;
        }

        if (document.activeElement !== box) {
          release(box);

          return;
        }

        // Still inside a block that is busy: that one holds it now.
        const other = [...shownRegions].find(
          (shownRegion) =>
            shownRegion.holder.value &&
            shownRegion.content.value?.contains(back),
        )?.holder.value;

        if (other) {
          release(box);
          hold(other, back);

          return;
        }

        if (back.isConnected) {
          back.focus({ preventScroll: true });
        }

        if (document.activeElement !== box) {
          release(box);

          return;
        }

        // What had the focus is gone (a row replaced, a button removed):
        // the holder keeps it rather than dropping it to the page, and
        // stops being focusable once the focus leaves.
        heldFor.delete(box);
      });
    },
    // Before the DOM update, so the focus moves before the content turns
    // inert and the browser drops it.
    { flush: 'pre' },
  );

  onBeforeUnmount(() => {
    shownRegions.delete(region);

    if (holder.value) {
      release(holder.value);
    }
  });
}
