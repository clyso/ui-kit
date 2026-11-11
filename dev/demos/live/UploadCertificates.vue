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
      name: 'osd-cluster-ca.crt',
      size: 2253,
      status: 'success',
      percent: 100,
    },
  ]);
  const error = ref<string>();
  const timers = new Map<number, number>();
  let nextId = 2;

  // Your upload goes here (fetch, XHR for progress). This one pretends:
  // a file with "legacy" in its name fails halfway.
  function start(item: Upload): void {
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

      if (row.name.includes('legacy') && row.percent >= 50) {
        stop(row.id);
        row.status = 'error';
        row.message = 'Not a PEM certificate';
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

  // A file from a dropped folder comes with its path: "certs/eu/ca.pem".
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

  // A stored file stays, busy, until the server says it is gone.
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
  <div class="upload-certificates">
    <CField
      label="Gateway certificates"
      hint="Files or whole folders. Try a file named legacy-gateway.crt to see a failure."
      :error="error"
    >
      <CUploadDrop
        v-model:error="error"
        accept=".pem,.crt"
        :max-size="256 * 1024"
        multiple
        @select="add"
      />
    </CField>

    <CUploadList
      v-if="files.length"
      aria-label="Gateway certificates"
    >
      <CUploadItem
        v-for="file in files"
        :key="file.id"
        :name="file.name"
        :size="file.size"
        :status="file.status"
        :percent="file.percent"
        :message="file.message"
        @cancel="cancel(file)"
        @retry="start(file)"
        @remove="remove(file)"
      />
    </CUploadList>
  </div>
</template>

<style scoped>
  .upload-certificates {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(460px, 100%);
  }
</style>
