<script setup lang="ts">
  import { h } from 'vue';
  import { CButton, CText, useToast } from '../../../src';

  const toast = useToast();

  function deleted(): void {
    toast.success({
      title: 'Bucket deleted',
      description: 'Photos and its 1,204,331 objects are gone.',
      meta: 'just now',
    });
  }

  function failed(): void {
    toast.error({
      title: 'Couldn’t reach the endpoint',
      description: () =>
        h('span', [
          h(CText, { strong: true }, () => 'rgw.frankfurt.example.io'),
          ' timed out after 30 s. Check the TLS settings and the firewall.',
        ]),
      actions: [{ label: 'Ignore' }, { label: 'Retry', onClick: failed }],
    });
  }

  function quota(): void {
    toast.warning({
      title: 'Quota at 90%',
      description: 'Videos will stop accepting writes at 100%.',
    });
  }

  function update(): void {
    toast.primary('A new version is ready. Your session stays open.');
  }

  function upload(): void {
    let done = 0;
    const uploading = toast.loading({
      title: 'Uploading 10 files to Photos',
      percentage: 0,
    });
    const timer = setInterval(() => {
      done += 1;

      if (done < 10) {
        uploading.update({
          title: `Uploading ${done + 1} of 10 files to Photos`,
          percentage: done * 10,
        });

        return;
      }

      clearInterval(timer);
      uploading.update({
        color: 'success',
        title: '10 files uploaded to Photos',
      });
    }, 400);
  }

  // Every press uses the same `key`, so the one toast is shown again instead
  // of a new toast piling up each time.
  function copied(): void {
    toast.success({ key: 'endpoint-copied', title: 'Endpoint copied' });
  }

  function save(): void {
    const saving = toast.loading({
      title: 'Saving the lifecycle rule',
      description: 'Photos, Invoices and Backups',
    });

    setTimeout(
      () =>
        saving.update({
          color: 'success',
          title: 'Lifecycle rule saved',
          description: 'Objects older than 7 years move to the cold tier.',
        }),
      2000,
    );
  }
</script>

<template>
  <div class="toast-calls">
    <CButton @click="deleted">Delete a bucket</CButton>
    <CButton @click="failed">Fail to connect</CButton>
    <CButton @click="quota">Fill a quota</CButton>
    <CButton @click="update">New version</CButton>
    <CButton @click="save">Save, then report</CButton>
    <CButton @click="copied">Copy, twice</CButton>
    <CButton @click="upload">Upload with progress</CButton>
    <CButton
      variant="ghost"
      @click="toast.closeAll()"
      >Close all</CButton
    >
  </div>
</template>

<style scoped>
  .toast-calls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
