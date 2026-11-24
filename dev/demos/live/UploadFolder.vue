<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CUploadDrop, CUploadItem, CUploadList } from '../../../src';

  // `directory`: a click chooses a folder; every file in it comes with its
  // path, ready to be an object key.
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
      hint="Each file keeps its path in the folder: photos/2026/a.jpg."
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
    <p
      v-if="picked.length > 8"
      class="upload-folder__more"
    >
      and {{ picked.length - 8 }} more files
    </p>
  </div>
</template>

<style scoped>
  .upload-folder {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(460px, 100%);
  }

  .upload-folder__more {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
