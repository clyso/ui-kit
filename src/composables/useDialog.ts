import { getCurrentInstance, type AppContext } from 'vue';
import CDialogRegion from '../components/CDialog/CDialogRegion.vue';
import { createRegion } from '../helpers/region';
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
const drawRegion = createRegion(CDialogRegion, 'c-dialog');

// The dialogs are drawn outside the app's tree, the first time one is
// asked for: nothing to place in the app, and it works from a store as from
// a page. They are drawn with the caller's app, and again when a dialog is
// asked from another app. The modals they open go to the browser's top
// layer, above an open modal or drawer too.
function ensureRegion(context: AppContext | undefined): void {
  if (typeof document === 'undefined') {
    return;
  }

  if (!host) {
    host = document.createElement('div');
    host.className = 'c-dialog-host';
    document.body.append(host);
  }

  drawRegion(host, context);
}

function ask(
  context: AppContext | undefined,
  type: DialogEntry['type'],
  options: DialogConfirmOptions | string,
): Promise<boolean> {
  ensureRegion(context);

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
 * Asks a question or tells something in a dialog, from code, like
 * Element's `ElMessageBox.confirm` and naive-ui's `useDialog`. There is no
 * modal to place and no `show` to keep. Only one dialog shows at a time: a
 * call made while a dialog is open waits its turn, except a call made from
 * a dialog's running `onConfirm`, which opens in front of that dialog.
 *
 * A `description` render function has access to the app's router (a
 * `RouterLink`), global components, plugins and `app.provide`. Called in a
 * component, `useDialog()` uses that component's app; outside a component,
 * the dialogs keep the app they were first drawn with. A store that may
 * ask the first question passes the app's context,
 * `useDialog(app._context)`.
 *
 * ```ts
 * const dialog = useDialog();
 * if (await dialog.confirm({ title: 'Pause replication?',
 *   description: 'Backup falls behind while paused.',
 *   confirmText: 'Pause replication' })) pause();
 * await dialog.alert('Replication paused');
 * ```
 */
export function useDialog(appContext?: AppContext): DialogApi {
  const context = appContext ?? getCurrentInstance()?.appContext;

  return {
    confirm: (options: DialogConfirmOptions | string) =>
      ask(context, 'confirm', options),
    alert: async (options: DialogAlertOptions | string) => {
      await ask(context, 'alert', options);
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
