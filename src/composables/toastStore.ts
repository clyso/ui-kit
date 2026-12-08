import { shallowReactive, shallowRef } from 'vue';
import type { ToastColor, ToastOptions, ToastPlacement } from '../types/toast';

export interface ToastEntry extends ToastOptions {
  id: number;
  color: ToastColor;
  /** Working: a spinner in place of the icon, and no timer. */
  loading: boolean;
}

/** How long a toast stays by default, in ms. */
export const DEFAULT_TOAST_DURATION = 8000;

/**
 * How long a toast stays, in ms; 0 until it is closed. One rule for the
 * toast's own timer and for which toast gives way when there are too many:
 * an error, one with actions, one still working or with a percentage stays.
 */
export function toastLifetime(toast: {
  color?: ToastColor;
  loading?: boolean;
  percentage?: number;
  duration?: number;
  actions?: unknown[];
}): number {
  if (toast.loading || toast.percentage !== undefined) {
    return 0;
  }

  if (toast.duration !== undefined) {
    return Math.max(0, toast.duration);
  }

  return toast.color === 'error' || toast.actions?.length
    ? 0
    : DEFAULT_TOAST_DURATION;
}

/** The toasts on screen, newest first. One list for the whole page. */
export const toasts = shallowReactive<ToastEntry[]>([]);

/**
 * The modal dialog the stack has moved into, while one is open: the stack
 * keeps clear of its head.
 */
export const toastDialog = shallowRef<HTMLDialogElement | null>(null);

/** Where the stack stands: set by `configureToasts({ placement })`. */
export const toastPlacement = shallowRef<ToastPlacement>('top-right');

export function removeToast(id: number): void {
  const index = toasts.findIndex((toast) => toast.id === id);

  if (index === -1) {
    return;
  }

  const [gone] = toasts.splice(index, 1);

  gone?.onClose?.();
}
