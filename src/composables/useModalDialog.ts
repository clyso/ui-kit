import {
  computed,
  nextTick,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  ref,
  useId,
  watch,
  type Ref,
} from 'vue';
import { dialogFocusDelegate, showModalOnTop } from '../helpers/overlay';
import { resetButtonColor } from './useButtonColor';
import { resetFormState } from './useFormState';
import { provideOverlayLayer, useOverlayTarget } from './useOverlayLayer';
import { useScrollLock } from './useScrollLock';

interface DialogDismissOptions {
  /** The dialog element. */
  dialog: Ref<HTMLDialogElement | null>;
  /** The component's `show` model. */
  show: Ref<boolean>;
  /** Esc, a click outside and the close button do nothing. */
  persistent?: () => boolean;
  /**
   * Whether the dialog is open as far as the component knows: `show` when
   * left out. One that is leaving is not.
   */
  isOpen?: () => boolean;
}

/**
 * How a modal dialog is closed: Esc, the browser's other ways to ask, a
 * click outside, and the browser closing it anyway. Bind `events` on the
 * dialog with `v-on`; `dismiss` is what its close button does.
 */
export function useDialogDismiss(options: DialogDismissOptions) {
  const { dialog, show } = options;
  const persistent = options.persistent ?? (() => false);
  const isOpen = options.isOpen ?? (() => show.value);

  function dismiss(): void {
    if (!persistent()) {
      show.value = false;
    }
  }

  // Esc is the dialog's to handle: the browser would close it behind the
  // model's back, and stops letting a page refuse a second Esc in a row.
  function onKeydown(event: KeyboardEvent): void {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !event.isComposing
    ) {
      event.preventDefault();
      dismiss();
    }
  }

  // Any other way the browser asks to close (a phone's back gesture).
  function onCancel(event: Event): void {
    event.preventDefault();
    dismiss();
  }

  // Closed by the browser anyway: the model follows, or a persistent dialog
  // comes straight back.
  function onNativeClose(): void {
    if (!isOpen()) {
      return;
    }

    if (persistent()) {
      showModalOnTop(dialog.value);
    } else {
      show.value = false;
    }
  }

  // The dialog fills the window; a click that both starts and ends on it,
  // not on the panel inside, is a click outside. A text selection dragged
  // out of the panel ends on the dialog too, and must not close it.
  let pressedOutside = false;

  function onPointerdown(event: PointerEvent): void {
    pressedOutside = event.target === dialog.value;
  }

  function onClick(event: MouseEvent): void {
    if (event.target === dialog.value && pressedOutside) {
      dismiss();
    }

    pressedOutside = false;
  }

  return {
    dismiss,
    events: {
      keydown: onKeydown,
      cancel: onCancel,
      close: onNativeClose,
      pointerdown: onPointerdown,
      click: onClick,
    },
  };
}

// What each open dialog gives the focus back to, the nearest first: what
// had the focus when it opened, then, when that was in another dialog,
// what that one gives it back to.
const returnTargets = new WeakMap<HTMLDialogElement, HTMLElement[]>();

function returnTargetsFrom(focused: Element | null): HTMLElement[] {
  if (!(focused instanceof HTMLElement) || focused === document.body) {
    return [];
  }

  const around = focused.closest('dialog');

  return [focused, ...((around && returnTargets.get(around)) ?? [])];
}

// The browser gives the focus back to what had it when the dialog opened.
// When that is gone or cannot take it (it was in a dialog closed under
// this one, or that dialog is closing round it), the focus would fall to
// the page: once what closed has left, it goes to the next one there.
function giveFocusBack(targets: HTMLElement[]): void {
  void nextTick(() => {
    const focused = document.activeElement;

    if (focused && focused !== document.body) {
      return;
    }

    for (const target of targets) {
      if (target.isConnected) {
        target.focus({ preventScroll: true });

        if (document.activeElement === target) {
          return;
        }
      }
    }
  });
}

interface ModalDialogOptions {
  /** The component's `show` model. */
  show: Ref<boolean>;
  /** Esc, a click outside and the close button do nothing. */
  persistent: () => boolean;
  /**
   * The custom property on the dialog that holds how long it takes to
   * leave, in ms (`--modal-leave-ms`): it stays drawn that long.
   */
  leaveVar: string;
  /**
   * With no control inside, the dialog itself takes the focus: it has
   * `tabindex="-1"`. Without it the focus stays where `showModal()` put it.
   */
  focusSelf?: boolean;
  /**
   * The `id` the app gave the dialog, its own in place of a generated one:
   * the floating parts inside find their layer by it.
   */
  id?: () => string | undefined;
}

/**
 * The part a modal and a drawer share: a `showModal()` dialog in the
 * browser's top layer, drawn while open and while it leaves, the page
 * under it held still. Esc, a click outside and its close button
 * (`dismiss`) close it unless it is persistent.
 *
 * The component teleports to `overlayTarget` a dialog with `dialogId`,
 * `ref="dialog"` and `v-on="events"`, drawn while `rendered`, its leaving
 * class on while `leaving`, and its body's slot drawn while `bodyShown`.
 */
export function useModalDialog(options: ModalDialogOptions) {
  const { show } = options;
  const dialog = ref<HTMLDialogElement | null>(null);
  // Drawn while open, and while it leaves after closing.
  const rendered = ref(show.value);
  const leaving = ref(false);
  // The body's slot, drawn only while the dialog is open.
  const bodyShown = ref(false);
  const ownId = useId();
  const dialogId = computed(() => options.id?.() || ownId);
  const titleId = useId();
  const descriptionId = useId();

  // The dialog is in the browser's top layer and the page under it is
  // inert: lists and tooltips opened inside go into the dialog.
  // Where it opens from: the body, or the element of a scoped theme or of
  // the overlay around it, whose theme it takes.
  const overlayTarget = useOverlayTarget();

  provideOverlayLayer(dialogId);
  // Drawn apart from the page: a form around it does not disable it, and
  // the colour of an alert it is declared in does not colour its buttons.
  resetFormState();
  resetButtonColor();

  const scroll = useScrollLock();
  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  let returnTo: HTMLElement[] = [];
  // On a page kept by `<KeepAlive>` and left: it opens once the page is back.
  let away = false;

  async function open(): Promise<void> {
    // Rendered on a server: drawn there, opened in the browser.
    if (typeof document === 'undefined' || away) {
      return;
    }

    clearTimeout(leaveTimer);
    leaving.value = false;

    if (rendered.value && dialog.value?.open) {
      return;
    }

    rendered.value = true;
    await nextTick();
    returnTo = returnTargetsFrom(document.activeElement);
    showModalOnTop(dialog.value);

    if (dialog.value) {
      returnTargets.set(dialog.value, returnTo);
    }

    scroll.lock();

    // The body comes once the dialog is open: closed, the dialog is not laid
    // out, and what measures itself on mount (a list's columns) would measure
    // nothing and jump. `showModal()` chose the focus without it: chosen
    // again with it, as the browser would have.
    const focused = document.activeElement;

    bodyShown.value = true;
    await nextTick();

    if (dialog.value?.open && document.activeElement === focused) {
      const target =
        dialogFocusDelegate(dialog.value) ??
        (options.focusSelf ? dialog.value : null);

      target?.focus();
    }
  }

  function finishClose(): void {
    dialog.value?.close();
    rendered.value = false;
    bodyShown.value = false;
    leaving.value = false;
    scroll.unlock();
    giveFocusBack(returnTo);
    returnTo = [];
  }

  function close(): void {
    if (!rendered.value || leaving.value) {
      return;
    }

    const duration = parseFloat(
      getComputedStyle(dialog.value as Element).getPropertyValue(
        options.leaveVar,
      ),
    );

    leaving.value = true;
    leaveTimer = setTimeout(finishClose, Number.isNaN(duration) ? 0 : duration);
  }

  watch(show, (isOpen) => (isOpen ? void open() : close()), {
    immediate: true,
  });

  const { dismiss, events } = useDialogDismiss({
    dialog,
    show,
    persistent: options.persistent,
    isOpen: () => show.value && !leaving.value && rendered.value,
  });

  // A page kept by `<KeepAlive>` and left is deactivated, not unmounted, and
  // its teleported dialog would stay over the next page, holding it inert:
  // the dialog leaves the top layer with its page and opens again, still
  // open by its model, when the page is shown again.
  onDeactivated(() => {
    away = true;
    clearTimeout(leaveTimer);

    if (rendered.value) {
      finishClose();
    }
  });

  onActivated(() => {
    away = false;

    if (show.value && !rendered.value) {
      void open();
    }
  });

  onBeforeUnmount(() => {
    clearTimeout(leaveTimer);
    // Closed before it goes, so the browser puts the focus back.
    dialog.value?.close();
    giveFocusBack(returnTo);
    returnTo = [];
  });

  return {
    dialog,
    rendered,
    leaving,
    bodyShown,
    dialogId,
    titleId,
    descriptionId,
    overlayTarget,
    dismiss,
    events,
  };
}
