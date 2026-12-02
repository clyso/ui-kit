<script setup lang="ts">
  import {
    busyDialogs,
    closingDialogs,
    dialogs,
    removeDialog,
    shownDialogs,
    type DialogEntry,
  } from '../../composables/dialogStore';
  import { declined } from '../../helpers/confirm';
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

  // The dialog waits on what this returns, as on any `@confirm`: it closes
  // when it resolves, stays when it rejects (the app's error reported) and
  // stays, with nothing reported, when the app's `onConfirm` declined with
  // `false`.
  async function onConfirm(entry: DialogEntry): Promise<false | undefined> {
    // Already running or closing: nothing to do, and no error.
    if (busyDialogs.has(entry.id) || !isOpen(entry)) {
      return;
    }

    // Busy before it runs: a dialog it asks at once opens in front.
    busyDialogs.add(entry.id);

    let result: unknown;

    try {
      result = await entry.options.onConfirm?.();
    } finally {
      // Refused (rethrown, for the dialog to report), declined or done.
      busyDialogs.delete(entry.id);
    }

    // Declined: the dialog stays, its call still unanswered.
    if (declined(result)) {
      return false;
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
    :confirm-name-text="
      entry.type === 'confirm' ? entry.options.confirmNameText : undefined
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
