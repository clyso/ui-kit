import { createApp, h } from 'vue';
import CDialogRegion from '../components/CDialog/CDialogRegion.vue';
import type {
  DialogAlertOptions,
  DialogApi,
  DialogConfirmOptions,
} from '../types/dialog';
import {
  busyDialogs,
  closingDialogs,
  dialogs,
  shownDialogs,
  type DialogEntry,
} from './dialogStore';

let nextId = 1;
let host: HTMLElement | undefined;

// The dialog is drawn by an app of its own, made the first time one is
// asked for: nothing to place in the app, and it works from a store as from
// a page. The modal it opens goes to the browser's top layer, above an open
// modal or drawer too.
function ensureRegion(): void {
  if (host || typeof document === 'undefined') {
    return;
  }

  host = document.createElement('div');
  host.className = 'c-dialog-host';
  document.body.append(host);

  const app = createApp({ render: () => h(CDialogRegion) });

  // Ids of its own, apart from the page's app: the title and the
  // description are found by id.
  app.config.idPrefix = 'c-dialog';
  app.mount(host);
}

function ask(
  type: DialogEntry['type'],
  options: DialogConfirmOptions | string,
): Promise<boolean> {
  ensureRegion();

  // Asked from the `onConfirm` of the dialog in front: it opens over that
  // one, which waits for its answer, instead of queueing behind it.
  const front = shownDialogs.value.at(-1);
  const parent =
    front && busyDialogs.has(front.id) && !closingDialogs.has(front.id)
      ? front.id
      : undefined;

  return new Promise((resolve) => {
    let answered = false;

    dialogs.push({
      id: nextId++,
      type,
      parent,
      options: typeof options === 'string' ? { title: options } : options,
      resolve: (confirmed) => {
        if (!answered) {
          answered = true;
          resolve(confirmed);
        }
      },
    });
  });
}

/**
 * Asks or tells from code, as Element's `ElMessageBox.confirm` and
 * naive-ui's `useDialog`: no modal to place, no `show` to keep. One at a
 * time; a call made while one is open waits its turn, except one made from
 * a dialog's running `onConfirm`, which opens in front of it.
 *
 * ```ts
 * const dialog = useDialog();
 * if (await dialog.confirm({ title: 'Pause replication?',
 *   description: 'Backup falls behind while paused.',
 *   confirmText: 'Pause replication' })) pause();
 * await dialog.alert('Replication paused');
 * ```
 */
export function useDialog(): DialogApi {
  return {
    confirm: (options: DialogConfirmOptions | string) =>
      ask('confirm', options),
    alert: async (options: DialogAlertOptions | string) => {
      await ask('alert', options);
    },
    closeAll: () => {
      for (const dialog of dialogs.splice(0)) {
        dialog.resolve(false);
      }

      busyDialogs.clear();
      closingDialogs.clear();
    },
  };
}
