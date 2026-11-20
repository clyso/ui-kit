<script setup lang="ts">
  import {
    busyDialogs,
    closingDialogs,
    dialogs,
    removeDialog,
    shownDialogs,
    type DialogEntry,
  } from '../../composables/dialogStore';
  import CDialog from './CDialog.vue';

  // The answered dialog fades out (the modal's 120 ms and a frame) before
  // the next one in line opens: one dialog at a time. Only a dialog asked
  // from a running `onConfirm` opens over the one that asked it.
  const LEAVE_MS = 160;

  // Still on screen and unanswered: not taken away by `closeAll()` while
  // its `onConfirm` ran.
  function isOpen(entry: DialogEntry): boolean {
    return dialogs.includes(entry) && !closingDialogs.has(entry.id);
  }

  function close(entry: DialogEntry, confirmed: boolean): void {
    if (!isOpen(entry)) {
      return;
    }

    entry.resolve(confirmed);
    busyDialogs.delete(entry.id);
    closingDialogs.add(entry.id);
    setTimeout(() => removeDialog(entry.id), LEAVE_MS);
  }

  async function onConfirm(entry: DialogEntry): Promise<void> {
    if (busyDialogs.has(entry.id) || !isOpen(entry)) {
      return;
    }

    // Busy before it runs: a dialog it asks at once opens in front.
    busyDialogs.add(entry.id);

    let result: unknown;

    try {
      result = entry.options.onConfirm?.();
    } catch {
      busyDialogs.delete(entry.id);

      return;
    }

    if (!(result instanceof Promise)) {
      busyDialogs.delete(entry.id);
    } else {
      try {
        await result;
      } catch {
        // Refused: the dialog stays, for another try.
        busyDialogs.delete(entry.id);

        return;
      }

      busyDialogs.delete(entry.id);
    }

    close(entry, true);
  }

  function onCancel(entry: DialogEntry): void {
    if (!busyDialogs.has(entry.id)) {
      close(entry, false);
    }
  }
</script>

<template>
  <CDialog
    v-for="entry in shownDialogs"
    :key="entry.id"
    :show="!closingDialogs.has(entry.id)"
    :type="entry.type"
    :title="entry.options.title"
    :description="
      typeof entry.options.description === 'string'
        ? entry.options.description
        : undefined
    "
    :confirm-text="entry.options.confirmText"
    :cancel-text="entry.options.cancelText"
    :danger="entry.options.danger"
    :focus="entry.options.focus"
    :confirm-name="
      entry.type === 'confirm' ? entry.options.confirmName : undefined
    "
    :confirm-name-label="
      entry.type === 'confirm' ? entry.options.confirmNameLabel : undefined
    "
    :width="entry.options.width"
    :loading="busyDialogs.has(entry.id)"
    @confirm="onConfirm(entry)"
    @cancel="onCancel(entry)"
  >
    <component
      :is="entry.options.description"
      v-if="typeof entry.options.description === 'function'"
    />
  </CDialog>
</template>
