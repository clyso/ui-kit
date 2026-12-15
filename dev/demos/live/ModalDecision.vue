<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CModal, CText } from '../../../src';

  const show = ref(false);
</script>

<template>
  <CButton @click="show = true">Pause replication</CButton>

  <CModal
    v-model:show="show"
    title="Pause replication?"
  >
    <CText tag="p">
      New files keep arriving in
      <CText
        tone="strong"
        strong
        >Production</CText
      >
      but are not copied to
      <CText
        tone="strong"
        strong
        >Backup</CText
      >
      until you resume. While replication is paused, Backup falls further
      behind.
    </CText>
    <template #footer>
      <CButton @click="show = false">Cancel</CButton>
      <CButton
        variant="solid"
        @click="show = false"
        >Pause replication</CButton
      >
    </template>
  </CModal>
</template>
