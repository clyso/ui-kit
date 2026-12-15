import { effectScope, getCurrentInstance, type AppContext } from 'vue';
import CToastRegion from '../components/CToast/CToastRegion.vue';
import { topModalDialog } from '../helpers/overlay';
import { createRegion } from '../helpers/region';
import type {
  ToastColor,
  ToastConfig,
  ToastHandle,
  ToastOptions,
} from '../types/toast';
import {
  removeToast,
  toastDialog,
  toastLifetime,
  toastPlacement,
  toasts,
  type ToastEntry,
} from './toastStore';
import { useViewport, type Viewport } from './useViewport';

// More than this, and the oldest goes: a stack taller than that is not
// read. A phone has room for fewer.
const limits = { max: 5, maxOnPhone: 3 };

/**
 * Sets how many toasts show at once and where they appear. Call it once for the
 * app, in `main.ts`: `configureToasts({ placement: 'bottom-right' })`.
 */
export function configureToasts(options: ToastConfig): void {
  const { placement, ...counts } = options;

  Object.assign(limits, counts);

  if (placement) {
    toastPlacement.value = placement;
  }
}

// The app's phone layout, under `CLayout`'s `breakpoint`, as the stack
// draws it: followed from the first toast on, for the page's life.
let viewport: Viewport | undefined;

function limit(): number {
  viewport ??= effectScope(true).run(useViewport);

  return Math.max(1, viewport?.isMobile.value ? limits.maxOnPhone : limits.max);
}

let nextId = 1;
let host: HTMLElement | undefined;
const drawRegion = createRegion(CToastRegion, 'c-toast');

// An open modal dialog makes the rest of the page inert: a toast outside
// it shows but cannot be pressed. The stack moves into the topmost one
// while it is open, and back when it closes; moving keeps the toasts.
// Inside it, the stack keeps clear of the dialog's head (CToastRegion).
function placeHost(): void {
  if (!host) {
    return;
  }

  const dialog = topModalDialog();
  const parent = dialog ?? document.body;

  if (host.parentElement !== parent || !host.isConnected) {
    parent.append(host);
  }

  toastDialog.value = dialog ?? null;
}

// The stack is drawn once, the first time a toast shows: no provider to
// place, and it works from a store as from a page. It is drawn with the
// caller's app, and again when a toast comes from another app.
function ensureRegion(context: AppContext | undefined): void {
  if (typeof document === 'undefined') {
    return;
  }

  const first = !host;

  if (!host) {
    host = document.createElement('div');
    host.className = 'c-toast-host';
  }

  drawRegion(host, context);
  placeHost();

  if (!first) {
    return;
  }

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
  context: AppContext | undefined,
  color: ToastColor,
  options: ToastOptions | string,
  loading = false,
): ToastHandle {
  ensureRegion(context);

  const entry: ToastEntry = {
    ...(typeof options === 'string' ? { title: options } : options),
    id: nextId++,
    color,
    loading,
  };

  // A toast with the `key` of one still on screen takes its place: the
  // same message twice is one toast, shown afresh.
  if (entry.key !== undefined) {
    const same = toasts.findIndex((toast) => toast.key === entry.key);

    if (same !== -1) {
      toasts.splice(same, 1);
    }
  }

  toasts.unshift(entry);

  // Too many: the oldest that would go by itself gives way. An error, a
  // toast with actions or one still working stays until it is closed, so
  // the page may hold more than the limit while those wait.
  while (toasts.length > limit()) {
    const passing = [...toasts]
      .reverse()
      .find((toast) => toast !== entry && toastLifetime(toast) > 0);

    if (!passing) {
      break;
    }

    removeToast(passing.id);
  }

  return {
    update(changes) {
      const index = toasts.findIndex((toast) => toast.id === entry.id);

      if (index !== -1) {
        toasts.splice(index, 1, {
          ...toasts[index]!,
          ...changes,
          // A colour is the result: the work it reported is over.
          loading: changes.color ? false : toasts[index]!.loading,
          percentage:
            'percentage' in changes
              ? changes.percentage
              : changes.color
                ? undefined
                : toasts[index]!.percentage,
        });
      }
    },
    close: () => removeToast(entry.id),
  };
}

/**
 * Shows toasts: short messages that confirm what the user has just done.
 * They appear at the top right under the header and disappear after 8
 * seconds; `configureToasts({ placement })` moves them to another corner or
 * to the middle of the top or bottom edge. You can call it anywhere, in a
 * page or in a store.
 *
 * A `description` render function has access to the app's router (a
 * `RouterLink`), global components, plugins and `app.provide`. Called in a
 * component, `useToast()` uses that component's app; outside a component,
 * the stack keeps the app it was first drawn with. A store that may show
 * the first toast passes the app's context, `useToast(app._context)`:
 *
 * ```ts
 * const toast = useToast();
 * toast.success('Bucket deleted');
 * toast.error({ title: 'Couldn’t reach the endpoint', description: '…',
 *   actions: [{ label: 'Retry', onClick: retry }] });
 * const saving = toast.loading('Saving the policy');
 * saving.update({ color: 'success', title: 'Policy saved' });
 * ```
 */
export function useToast(appContext?: AppContext) {
  const context = appContext ?? getCurrentInstance()?.appContext;

  return {
    info: (options: ToastOptions | string) => show(context, 'info', options),
    success: (options: ToastOptions | string) =>
      show(context, 'success', options),
    warning: (options: ToastOptions | string) =>
      show(context, 'warning', options),
    error: (options: ToastOptions | string) => show(context, 'error', options),
    /** News in the product's own colour that is none of the four statuses. */
    primary: (options: ToastOptions | string) =>
      show(context, 'primary', options),
    /** Work in progress: a spinner and no timer until `update` gives the result. */
    loading: (options: ToastOptions | string) =>
      show(context, 'info', options, true),
    /** Closes every toast. */
    closeAll: () => [...toasts].forEach((toast) => removeToast(toast.id)),
  };
}
