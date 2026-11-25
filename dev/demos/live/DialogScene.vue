<script setup lang="ts">
  import { watch } from 'vue';
  import { CButton, CDialog } from '../../../src';

  // The playground's dialog, opened from a button. Confirming closes it, as
  // the app does once the action is done; with `loading` on, the action
  // runs for a moment and then the dialog closes.
  defineOptions({ inheritAttrs: false });

  const props = defineProps<{
    title: string;
    show?: boolean;
    loading?: boolean;
    text?: string;
  }>();
  const emit = defineEmits<{ 'update:show': [show: boolean] }>();

  watch(
    () => props.show && props.loading,
    (running) => {
      if (running) {
        window.setTimeout(() => emit('update:show', false), 1500);
      }
    },
  );
</script>

<template>
  <CButton @click="emit('update:show', true)">Open the dialog</CButton>
  <CDialog
    v-bind="$attrs"
    :title="title"
    :show="show"
    :loading="loading"
    @update:show="emit('update:show', $event)"
    @confirm="emit('update:show', false)"
  />
</template>
