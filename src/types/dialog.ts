import type { VNodeChild } from 'vue';

/** The options of `useDialog().alert()`: a message with one button. */
export interface DialogAlertOptions {
  /** What the user is told or asked, in a few words: "Replication paused". */
  title: string;

  /**
   * The consequence, in a sentence or two. A string becomes the dialog's
   * description, which screen readers read together with the title. A render
   * function puts markup in the body; it is drawn with the app's router,
   * components and plugins.
   */
  description?: string | (() => VNodeChild);

  /** The text of the button: a verb rather than "OK", when there is one. */
  confirmText?: string;

  /**
   * Marks an action that cannot be undone: a warning sign appears before the
   * title, screen readers announce the dialog as an alert, and the confirm
   * button turns red.
   */
  danger?: boolean;

  /** The width of the panel; 420 px when left out. */
  width?: number | string;
}

/** The options of `useDialog().confirm()`. */
export interface DialogConfirmOptions extends DialogAlertOptions {
  /** The text of the cancel button. */
  cancelText?: string;

  /**
   * Which button has the focus when the dialog opens, so Enter presses it. When
   * left out, it is the confirm button, or Cancel in a `danger` dialog, so
   * pressing Enter by mistake destroys nothing.
   */
  focus?: 'confirm' | 'cancel';

  /**
   * Runs when the user confirms, before the dialog closes. While a Promise it
   * returns is running, the button shows a spinner and the dialog stays open.
   * The dialog closes when the Promise resolves and stays open when it rejects,
   * so the user can try again; the error is reported the way Vue reports errors
   * in handlers. Returning `false`, or a Promise of `false`, keeps the dialog
   * open with nothing reported: the app declined on purpose (for example, the
   * user refused a second question).
   */
  onConfirm?: () => unknown;

  /**
   * The name of the resource, which the user must type to confirm; the confirm
   * button stays disabled until it matches. Use it for an action that cannot be
   * undone.
   */
  confirmName?: string;

  /**
   * The text above the name field; "Type the name to confirm" when left out.
   */
  confirmNameText?: string;
}

/**
 * Asks questions or tells something from code, one dialog at a time: a second
 * call waits until the first dialog is answered.
 */
export interface DialogApi {
  /**
   * Asks a question. Resolves to `true` when the user confirms, and to `false`
   * on Cancel, Esc, a click outside or the close button. A string is used as
   * the title.
   */
  confirm: (options: DialogConfirmOptions | string) => Promise<boolean>;
  /**
   * Tells the user something and waits until it is read: resolves when the
   * dialog closes in any way.
   */
  alert: (options: DialogAlertOptions | string) => Promise<void>;
  /**
   * Closes the dialog on screen and all dialogs waiting in line, as if they
   * were cancelled.
   */
  closeAll: () => void;
}
