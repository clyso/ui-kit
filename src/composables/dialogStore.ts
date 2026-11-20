import { computed, reactive, shallowReactive } from 'vue';
import type { DialogConfirmOptions } from '../types/dialog';

export interface DialogEntry {
  id: number;
  type: 'confirm' | 'alert';
  options: DialogConfirmOptions;
  /**
   * The dialog whose `onConfirm` was running when this one was asked: it
   * opens in front of that one instead of waiting behind it.
   */
  parent?: number;
  /** Answers the call that opened it; a second answer does nothing. */
  resolve: (confirmed: boolean) => void;
}

/** Every dialog asked and not yet gone, in the order asked. */
export const dialogs = shallowReactive<DialogEntry[]>([]);

/** Dialogs whose `onConfirm` is running. */
export const busyDialogs = reactive(new Set<number>());

/** Dialogs answered and fading out. */
export const closingDialogs = reactive(new Set<number>());

/**
 * The dialogs on screen, bottom first: the first in line, and in front of
 * a busy one, the first asked from its `onConfirm` — and so on.
 */
export const shownDialogs = computed<DialogEntry[]>(() => {
  const ids = new Set(dialogs.map((dialog) => dialog.id));
  const first = dialogs.find(
    (dialog) => dialog.parent === undefined || !ids.has(dialog.parent),
  );
  const chain: DialogEntry[] = [];

  for (let entry = first; entry;) {
    chain.push(entry);

    const parent: DialogEntry = entry;

    entry = busyDialogs.has(parent.id)
      ? dialogs.find((dialog) => dialog.parent === parent.id)
      : undefined;
  }

  return chain;
});

export function removeDialog(id: number): void {
  const index = dialogs.findIndex((dialog) => dialog.id === id);

  if (index !== -1) {
    dialogs.splice(index, 1);
  }

  busyDialogs.delete(id);
  closingDialogs.delete(id);
}
