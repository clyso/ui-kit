<script setup lang="ts">
  import { computed, ref, useAttrs } from 'vue';
  import { CField, CUploadDrop, CUploadItem, CUploadList } from '../../../src';

  // The playground's zone in a field, the files it took listed under it:
  // a pick shows, and a file turned down says why in the field.
  defineOptions({ inheritAttrs: false });

  const props = defineProps<{ error?: string }>();
  const emit = defineEmits<{ 'update:error': [value: string | undefined] }>();
  const attrs = useAttrs();

  // Everything else the playground hands in, but its slot text.
  const bindings = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });

  const files = ref<{ name: string; size: number }[]>([]);

  function add(picked: File[], paths: string[]): void {
    files.value.push(
      ...picked.map((file, index) => ({
        name: paths[index] ?? file.name,
        size: file.size,
      })),
    );
  }
</script>

<template>
  <div class="upload-scene">
    <CField
      label="Files"
      :error="props.error || undefined"
    >
      <CUploadDrop
        v-bind="bindings"
        :error="props.error"
        @update:error="emit('update:error', $event)"
        @select="add"
      />
    </CField>

    <CUploadList
      v-if="files.length"
      aria-label="Files picked"
    >
      <CUploadItem
        v-for="(file, index) in files"
        :key="`${index}:${file.name}`"
        :name="file.name"
        :size="file.size"
        @remove="files.splice(index, 1)"
      />
    </CUploadList>
  </div>
</template>

<style scoped>
  .upload-scene {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
</style>
