<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import {
    CField,
    CUploadDrop,
    CUploadItem,
    CUploadList,
    type UploadStatus,
  } from '../../../src';

  interface Upload {
    id: number;
    name: string;
    size: number;
    status: UploadStatus;
    percent: number;
    message?: string;
  }

  const files = ref<Upload[]>([
    {
      id: 1,
      name: 'reports/2026-10.pdf',
      size: 482_113,
      status: 'success',
      percent: 100,
    },
  ]);
  const error = ref<string>();
  const timers = new Map<number, number>();
  let nextId = 2;
  let started = 0;

  // Your upload code goes here (fetch, or XHR if you need progress). This one
  // only pretends to upload. Every third file fails halfway, so you can try
  // Retry.
  function start(item: Upload): void {
    const fails = ++started % 3 === 0;

    item.status = 'uploading';
    item.percent = 0;
    item.message = undefined;

    const timer = window.setInterval(() => {
      const row = files.value.find((file) => file.id === item.id);

      if (!row) {
        stop(item.id);

        return;
      }

      row.percent += 9;

      if (fails && row.percent >= 50) {
        stop(row.id);
        row.status = 'error';
        row.message = 'The connection was lost';
      } else if (row.percent >= 100) {
        stop(row.id);
        row.status = 'success';
      }
    }, 300);

    timers.set(item.id, timer);
  }

  function stop(id: number): void {
    window.clearInterval(timers.get(id));
    timers.delete(id);
  }

  // A file from a dropped folder comes with its path, for example
  // "photos/2026/a.jpg".
  function add(picked: File[], paths: string[]): void {
    picked.forEach((file, index) => {
      const item: Upload = {
        id: nextId++,
        name: paths[index] ?? file.name,
        size: file.size,
        status: 'pending',
        percent: 0,
      };

      files.value.push(item);
      start(files.value[files.value.length - 1]!);
    });
  }

  function cancel(item: Upload): void {
    stop(item.id);
    files.value = files.value.filter((file) => file.id !== item.id);
  }

  // A stored file stays in the list, shown as busy, until the server confirms
  // that it is deleted.
  function remove(item: Upload): void {
    if (item.status !== 'success') {
      cancel(item);

      return;
    }

    item.status = 'deleting';
    window.setTimeout(() => cancel(item), 1200);
  }

  onBeforeUnmount(() => timers.forEach((timer) => window.clearInterval(timer)));
</script>

<template>
  <div class="upload-bucket">
    <CField
      label="Upload to invoices-2026"
      hint="Choose any files, or drag in whole folders. Each file can be up to 50 MB. Every third upload fails, so you can try Retry."
      :error="error"
    >
      <CUploadDrop
        v-model:error="error"
        :max-size="50 * 1024 * 1024"
        multiple
        @select="add"
      />
    </CField>

    <CUploadList
      v-if="files.length"
      aria-label="Files in invoices-2026"
    >
      <CUploadItem
        v-for="file in files"
        :key="file.id"
        :name="file.name"
        :size="file.size"
        :status="file.status"
        :percentage="file.percent"
        :message="file.message"
        @cancel="cancel(file)"
        @retry="start(file)"
        @remove="remove(file)"
      />
    </CUploadList>
  </div>
</template>

<style scoped>
  .upload-bucket {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(460px, 100%);
  }
</style>
