<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CUploadDrop, CUploadItem, CUploadList } from '../../../src';

  // `accept` and `maxSize`: anything else is turned down, with the reason
  // in the field's error. Try a PDF, or a photo over 5 MB.
  const error = ref<string>();
  const images = ref<{ name: string; size: number }[]>([]);

  function add(files: File[]): void {
    images.value.push(
      ...files.map((file) => ({ name: file.name, size: file.size })),
    );
  }
</script>

<template>
  <div class="upload-images">
    <CField
      label="Team photos"
      hint="Try a PDF, or a picture over 5 MB, to see it turned down."
      :error="error"
    >
      <CUploadDrop
        v-model:error="error"
        accept=".png,.jpg,.jpeg,.webp"
        :max-size="5 * 1024 * 1024"
        multiple
        @select="add"
      />
    </CField>

    <CUploadList
      v-if="images.length"
      aria-label="Team photos"
    >
      <CUploadItem
        v-for="(image, index) in images"
        :key="`${index}:${image.name}`"
        :name="image.name"
        :size="image.size"
        @remove="images.splice(index, 1)"
      />
    </CUploadList>
  </div>
</template>

<style scoped>
  .upload-images {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(460px, 100%);
  }
</style>
