<script setup lang="ts">
  import { CButton, CModal } from '../../../src';

  // The playground's modal, opened from a button, with its two actions: a
  // `persistent` one still closes from Cancel.
  defineOptions({ inheritAttrs: false });

  defineProps<{ show?: boolean; text?: string }>();
  const emit = defineEmits<{ 'update:show': [show: boolean] }>();
</script>

<template>
  <CButton @click="emit('update:show', true)">Open the modal</CButton>
  <CModal
    v-bind="$attrs"
    :show="show"
    @update:show="emit('update:show', $event)"
  >
    {{ text }}
    <template #footer>
      <CButton
        variant="secondary"
        @click="emit('update:show', false)"
        >Cancel</CButton
      >
      <CButton
        variant="primary"
        @click="emit('update:show', false)"
        >Pause replication</CButton
      >
    </template>
  </CModal>
</template>
