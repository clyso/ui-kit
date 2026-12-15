<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CModal, CText } from '../../../src';

  const show = ref(false);
</script>

<template>
  <CButton
    variant="outline"
    color="error"
    @click="show = true"
    >Delete snapshot</CButton
  >

  <CModal
    v-model:show="show"
    title="Delete snapshot nightly-2026-11-19?"
    danger
  >
    <CText tag="p">
      The snapshot of
      <CText
        tone="strong"
        strong
        >Photos</CText
      >
      taken last night will be deleted. The bucket and its other snapshots stay.
      This cannot be undone.
    </CText>
    <template #footer>
      <CButton @click="show = false">Cancel</CButton>
      <CButton
        variant="solid"
        color="error"
        @click="show = false"
        >Delete snapshot</CButton
      >
    </template>
  </CModal>
</template>
