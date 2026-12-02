import { onBeforeUnmount, watch } from 'vue';

interface EscapeToDismiss {
  /** Whether the floating part is shown. */
  isOpen: () => boolean;
  /** The floating part: a tooltip's tip, a popover's panel. */
  floating: () => Element | null | undefined;
  /**
   * The trigger, when its `aria-expanded` says this part is open (a
   * popover's). A tooltip's trigger has its own list, so it gives none.
   */
  trigger?: () => Element | null | undefined;
  /** Hides it, leaving the focus where it is. */
  dismiss: () => void;
}

/**
 * Esc pressed anywhere hides what the pointer or the focus brought up (a
 * tooltip, a popover on hover), without moving either (WCAG 1.4.13). It is
 * the innermost layer then, so it takes that Esc alone: a dialog under it
 * stays open. Two Escs are not its own and go on after it hides: one for an
 * open list where the focus is (a select's), and one in a dialog opened
 * over it. Esc with the focus inside the floating part is left to the part
 * itself, which knows where the focus goes back.
 */
export function useEscapeToDismiss(options: EscapeToDismiss): void {
  function onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) {
      return;
    }

    const floating = options.floating();
    const focused = document.activeElement;

    if (floating && focused && floating.contains(focused)) {
      return;
    }

    const list = focused?.closest('[aria-expanded="true"]');
    const ownList = !!list && list === options.trigger?.();
    const dialog = focused?.closest('dialog[open]');
    const dialogOver = !!dialog && !!floating && !dialog.contains(floating);

    if ((!list || ownList) && !dialogOver) {
      event.preventDefault();
      event.stopPropagation();
    }

    options.dismiss();
  }

  function listen(on: boolean): void {
    // Rendered on a server: no page to listen to.
    if (typeof document === 'undefined') {
      return;
    }

    if (on) {
      document.addEventListener('keydown', onKeydown, true);
    } else {
      document.removeEventListener('keydown', onKeydown, true);
    }
  }

  watch(options.isOpen, listen, { immediate: true });
  onBeforeUnmount(() => listen(false));
}
