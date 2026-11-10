import { createApp, h } from 'vue';
import CToastRegion from '../components/CToast/CToastRegion.vue';
import type { ToastHandle, ToastOptions, ToastType } from '../types/toast';
import { removeToast, toasts, type ToastEntry } from './toastStore';

/** More than this, and the oldest goes: a stack taller than that is not read. */
const MAX_TOASTS = 5;

let nextId = 1;
let host: HTMLElement | undefined;

// An open modal dialog makes the rest of the page inert: a toast outside
// it shows but cannot be pressed. The stack moves into the topmost one
// while it is open, and back when it closes; moving keeps the toasts.
function placeHost(): void {
  if (!host) {
    return;
  }

  const modal = [...document.querySelectorAll('dialog[open]')]
    .filter((dialog) => dialog.matches(':modal'))
    .at(-1);
  const parent = modal ?? document.body;

  if (host.parentElement !== parent || !host.isConnected) {
    parent.append(host);
  }
}

// The stack is drawn once, the first time a toast shows: no provider to
// place, and it works from a store as from a page.
function ensureRegion(): void {
  if (host || typeof document === 'undefined') {
    placeHost();

    return;
  }

  host = document.createElement('div');
  host.className = 'c-toast-host';
  createApp({ render: () => h(CToastRegion) }).mount(host);
  placeHost();

  // A dialog opening or closing anywhere; one taken out of the body while
  // open (it would take the stack with it).
  // Many changes in a frame are one check: the page may be busy.
  let queued = false;

  new MutationObserver(() => {
    if (queued) {
      return;
    }

    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      placeHost();
    });
  }).observe(document.body, {
    subtree: true,
    attributeFilter: ['open'],
    childList: true,
  });
}

function show(
  type: ToastType,
  options: ToastOptions | string,
  loading = false,
): ToastHandle {
  ensureRegion();

  const entry: ToastEntry = {
    ...(typeof options === 'string' ? { title: options } : options),
    id: nextId++,
    type,
    loading,
  };

  toasts.unshift(entry);

  while (toasts.length > MAX_TOASTS) {
    const oldest = toasts.at(-1);

    if (oldest) {
      removeToast(oldest.id);
    }
  }

  return {
    update(changes) {
      const index = toasts.findIndex((toast) => toast.id === entry.id);

      if (index !== -1) {
        toasts.splice(index, 1, {
          ...toasts[index]!,
          ...changes,
          // A type is the result: the work it reported is over.
          loading: changes.type ? false : toasts[index]!.loading,
          progress:
            'progress' in changes
              ? changes.progress
              : changes.type
                ? undefined
                : toasts[index]!.progress,
        });
      }
    },
    close: () => removeToast(entry.id),
  };
}

/**
 * Short confirmations of what the user just did, top right under the
 * header, gone after 8 s. Call it anywhere — a page, a store:
 *
 * ```ts
 * const toast = useToast();
 * toast.success('Bucket deleted');
 * toast.error({ title: 'Couldn’t reach the endpoint', description: '…',
 *   actions: [{ label: 'Retry', onClick: retry }] });
 * const saving = toast.loading('Saving the policy');
 * saving.update({ type: 'success', title: 'Policy saved' });
 * ```
 */
export function useToast() {
  return {
    info: (options: ToastOptions | string) => show('info', options),
    success: (options: ToastOptions | string) => show('success', options),
    warning: (options: ToastOptions | string) => show('warning', options),
    error: (options: ToastOptions | string) => show('error', options),
    /** Work under way: a spinner and no timer until `update` gives the result. */
    loading: (options: ToastOptions | string) => show('info', options, true),
    /** Closes every toast. */
    closeAll: () => [...toasts].forEach((toast) => removeToast(toast.id)),
  };
}
