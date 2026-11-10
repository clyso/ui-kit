import type { VNodeChild } from 'vue';

export const TOAST_TYPES = ['info', 'success', 'warning', 'error'] as const;

/** The alert intents a toast takes: what happened to the action. */
export type ToastType = (typeof TOAST_TYPES)[number];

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
