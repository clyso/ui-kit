<script setup lang="ts">
  import {
    CButton,
    CDescriptionItem,
    CDescriptionList,
    CDrawer,
  } from '../../../src';

  // The playground's drawer, opened from a button; Done in the footer
  // shuts even a `persistent` one.
  defineOptions({ inheritAttrs: false });

  // `text` is the playground's default-slot field: the drawer takes no text.
  defineProps<{ show?: boolean; text?: string }>();
  const emit = defineEmits<{ 'update:show': [show: boolean] }>();
</script>

<template>
  <CButton @click="emit('update:show', true)">Open the drawer</CButton>
  <CDrawer
    v-bind="$attrs"
    :show="show"
    @update:show="emit('update:show', $event)"
  >
    <CDescriptionList title="Overview">
      <CDescriptionItem label="City">Frankfurt</CDescriptionItem>
      <CDescriptionItem label="Raw capacity">2.4 PiB</CDescriptionItem>
      <CDescriptionItem label="Owner">Anna Berg</CDescriptionItem>
    </CDescriptionList>
    <template #footer>
      <CButton
        variant="secondary"
        @click="emit('update:show', false)"
        >Done</CButton
      >
    </template>
  </CDrawer>
</template>
