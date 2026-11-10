import { shallowReactive } from 'vue';
import type { ToastOptions, ToastType } from '../types/toast';

export interface ToastEntry extends ToastOptions {
  id: number;
  type: ToastType;
  /** Working: a spinner in place of the icon, and no timer. */
  loading: boolean;
}

/** The toasts on screen, newest first. One list for the whole page. */
export const toasts = shallowReactive<ToastEntry[]>([]);

export function removeToast(id: number): void {
  const index = toasts.findIndex((toast) => toast.id === id);

  if (index === -1) {
    return;
  }

  const [gone] = toasts.splice(index, 1);

  gone?.onClose?.();
}
