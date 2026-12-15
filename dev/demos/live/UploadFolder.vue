<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CField,
    CText,
    CUploadDrop,
    CUploadItem,
    CUploadList,
  } from '../../../src';

  // With `directory`, a click chooses a folder instead of files. Every file in
  // it comes with its path, which can be used as the object key.
  const picked = ref<{ path: string; size: number }[]>([]);

  function add(files: File[], paths: string[]): void {
    picked.value = files.map((file, index) => ({
      path: paths[index] ?? file.name,
      size: file.size,
    }));
  }
</script>

<template>
  <div class="upload-folder">
    <CField
      label="Upload a folder"
      hint="Each file keeps its path inside the folder, for example photos/2026/a.jpg."
    >
      <CUploadDrop
        directory
        @select="add"
      />
    </CField>

    <CUploadList
      v-if="picked.length"
      aria-label="Files in the folder"
    >
      <CUploadItem
        v-for="file in picked.slice(0, 8)"
        :key="file.path"
        :name="file.path"
        :size="file.size"
        @remove="picked = picked.filter((one) => one !== file)"
      />
    </CUploadList>
    <CText
      v-if="picked.length > 8"
      tag="p"
      tone="muted"
    >
      and {{ picked.length - 8 }} more files
    </CText>
  </div>
</template>

<style scoped>
  .upload-folder {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(460px, 100%);
  }
</style>
