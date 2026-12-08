import type { VNodeChild } from 'vue';

/** What `useDialog().alert()` shows: a message with one button. */
export interface DialogAlertOptions {
  /** What the user is told or asked, in a few words: "Replication paused". */
  title: string;

  /**
   * The consequence, in a sentence or two. A string is the dialog's
   * description (read out with the title); a render function puts markup
   * in its body, drawn with the app's router, components and plugins.
   */
  description?: string | (() => VNodeChild);

  /** The button that answers: a verb, not "OK", when there is one. */
  confirmText?: string;

  /**
   * An action that cannot be undone: a warning sign before the title, the
   * dialog announced as an alert, the confirm button red.
   */
  danger?: boolean;

  /** The panel's width; 420 when left out. */
  width?: number | string;
}

/** What `useDialog().confirm()` asks. */
export interface DialogConfirmOptions extends DialogAlertOptions {
  /** The way out. */
  cancelText?: string;

  /**
   * Which button holds the focus as the dialog opens, so Enter presses it.
   * Left out: the confirm button, and Cancel in a `danger` dialog, so a
   * stray Enter destroys nothing.
   */
  focus?: 'confirm' | 'cancel';

  /**
   * Runs on confirm, before the dialog closes. While a Promise it returns
   * runs, the button spins and the dialog stays; it closes when the Promise
   * resolves and stays open when it rejects, so the user can try again,
   * the error reported as Vue reports a handler's. Returning `false`, or a
   * Promise of `false`, keeps it open with nothing reported: the app
   * declined on purpose (a second question was refused).
   */
  onConfirm?: () => unknown;

  /**
   * The resource's name, typed to confirm: the confirm button waits until
   * it matches. For an action that cannot be undone.
   */
  confirmName?: string;

  /** Above the name field: "Type the name to confirm" when left out. */
  confirmNameText?: string;
}

/**
 * Asks or tells from code, one dialog at a time: a second call waits until
 * the first is answered.
 */
export interface DialogApi {
  /**
   * Asks a question: resolves `true` on confirm, `false` on Cancel, Esc, a
   * click outside or the close button. A string is the title.
   */
  confirm: (options: DialogConfirmOptions | string) => Promise<boolean>;
  /** Tells something and waits until it is read: resolves on any close. */
  alert: (options: DialogAlertOptions | string) => Promise<void>;
  /** Closes the dialog on screen and every one waiting, as cancelled. */
  closeAll: () => void;
}
