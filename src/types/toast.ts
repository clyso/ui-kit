import type { VNodeChild } from 'vue';
import type { IconName } from '../icons/registry';
import type { Color } from './color';

/**
 * What happened to the action: `info`, `success`, `warning` or `error`.
 * `primary` is for news in the product's own colour that is none of these ("A
 * new version is out").
 */
export type ToastColor = Exclude<Color, 'neutral'>;

/**
 * Where the stack of toasts appears: in a corner, or in the middle of the top
 * or bottom edge (`top`, `bottom`). The newest toast is the one nearest the
 * edge. On a phone the stack takes the full width, at the top or at the bottom.
 */
export type ToastPlacement =
  'top-right' | 'top' | 'top-left' | 'bottom-right' | 'bottom' | 'bottom-left';

/**
 * The settings that `configureToasts()` sets for the whole app. Each one is
 * optional.
 */
export interface ToastConfig {
  /** How many toasts show at once on a wide screen. Default 5. */
  max?: number;

  /**
   * How many toasts show at once in the phone layout, that is, below
   * `CLayout`'s `breakpoint` (768 px by default). Default 3.
   */
  maxOnPhone?: number;

  /**
   * Where the stack appears. Default `top-right`. A stack at the top appears
   * under `CLayout`'s header, and under a banner above the header too. A stack
   * at the bottom appears above the `CBottomBar` on a phone.
   */
  placement?: ToastPlacement;
}

/** A button on a toast. Pressing it closes the toast. */
export interface ToastAction {
  /** The button's text, such as "Retry". */
  label: string;
  /**
   * Called when the button is pressed; the toast closes after it. When left
   * out, the button only closes the toast.
   */
  onClick?: () => void;
}

/** The options of a toast shown with `useToast()`. */
export interface ToastOptions {
  /** The main line: what happened, in a few words, such as "Bucket deleted". */
  title: string;

  /**
   * An ID for the message. A new toast with the same key as a toast still on
   * screen replaces it, so "Settings saved" shown twice is one toast, shown
   * afresh.
   */
  key?: string | number;

  /**
   * The details: what it was about and what to do next. Pass a render function
   * to show markup; it is drawn with the app's router, components and plugins.
   */
  description?: string | (() => VNodeChild);

  /**
   * A small line of extra information under the text, such as "just now" or a
   * request ID.
   */
  meta?: string;

  /**
   * The buttons on the toast, at most two, aligned to the right. The last one
   * is the main action ("Retry"), the other one is plain ("Dismiss"). A toast
   * with actions stays until it is closed.
   */
  actions?: ToastAction[];

  /**
   * How long the toast stays on screen, in milliseconds. `0` keeps it until it
   * is closed. When left out, the toast stays for 8 seconds, but an error, a
   * toast with actions and a toast with work in progress stay until closed.
   */
  duration?: number;

  /**
   * How far the work has got, from 0 to 100. A progress bar runs along the
   * bottom of the toast; move it with `update`. A toast with progress stays
   * until it is done.
   */
  percentage?: number;

  /**
   * The icon before the title, by name. When left out, each colour has its own
   * icon (a bell for `primary`). `false` shows no icon.
   */
  icon?: IconName | false;

  /** Whether the toast has a close button. */
  closable?: boolean;

  /** Called once the toast is gone, however it was closed. */
  onClose?: () => void;
}

/**
 * A toast on screen, returned by `useToast()`. Use it to change the toast as
 * the work goes on, or to close it.
 */
export interface ToastHandle {
  /**
   * Changes the toast's text or colour, or turns a toast with work in progress
   * into the result.
   */
  update: (changes: Partial<ToastOptions> & { color?: ToastColor }) => void;
  /** Removes the toast from the screen at once. */
  close: () => void;
}
