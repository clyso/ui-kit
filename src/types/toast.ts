import type { VNodeChild } from 'vue';
import type { IconName } from '../icons/registry';

export const TOAST_TYPES = [
  'info',
  'success',
  'warning',
  'error',
  'primary',
] as const;

/**
 * What happened to the action: the four alert intents, and `primary` for
 * news in the product's own colour that is none of them ("A new version is
 * out").
 */
export type ToastType = (typeof TOAST_TYPES)[number];

/** The four statuses, shared by alerts, toasts, results and notifications. */
export type ToastStatus = Exclude<ToastType, 'primary'>;

/** A button on a toast. Pressing it closes the toast. */
export interface ToastAction {
  /** The button's text: "Retry". */
  label: string;
  /** What it does; the toast closes after it. Left out, it only closes the toast. */
  onClick?: () => void;
}

/** What `useToast()` shows. */
export interface ToastOptions {
  /** What happened, in a few words: "Bucket deleted". */
  title: string;

  /**
   * Names the message: a toast with the key of one still on screen takes
   * its place, so "Settings saved" twice is one toast, shown afresh.
   */
  key?: string | number;

  /** The detail: what it was, what to do next. A render function for markup. */
  description?: string | (() => VNodeChild);

  /** A small line under it: "just now", a request ID. */
  meta?: string;

  /**
   * At most two, right-aligned; the last is the main one ("Retry"), the
   * other plain ("Dismiss"). A toast with actions stays until closed.
   */
  actions?: ToastAction[];

  /**
   * How long it stays, in ms; `0` stays until closed. Left out: 8 s, and
   * an error, a toast with actions and one still working stay.
   */
  duration?: number;

  /**
   * How far the work it reports has got, 0 to 100: a bar along its foot,
   * moved with `update`. A toast with progress stays until it is done.
   */
  progress?: number;

  /**
   * The icon before the title, by name. Left out, the type's own (a bell
   * for `primary`); `false` shows none.
   */
  icon?: IconName | false;

  /** The close button. */
  closable?: boolean;

  /** Called once it is gone, however it was closed. */
  onClose?: () => void;
}

/** A toast on screen: change it as the work it reports goes on, or close it. */
export interface ToastHandle {
  /** Changes what it says, its type, or turns a working toast into a result. */
  update: (changes: Partial<ToastOptions> & { type?: ToastType }) => void;
  /** Takes it off the screen now. */
  close: () => void;
}
