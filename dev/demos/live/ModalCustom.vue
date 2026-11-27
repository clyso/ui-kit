<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDescriptionItem,
    CDescriptionList,
    CModal,
    CTag,
    CText,
    useToast,
  } from '../../../src';

  const toast = useToast();
  const compare = ref(false);
  const expired = ref(false);

  function signIn(): void {
    expired.value = false;
    toast.success('Signed in again');
  }
</script>

<template>
  <div class="modal-custom">
    <CButton @click="compare = true">Compare policies</CButton>
    <CButton @click="expired = true">Let the session expire</CButton>
  </div>

  <CModal
    v-model:show="compare"
    :width="640"
  >
    <template #title>
      Apply <b>photos-frankfurt</b> policy
      <CTag
        color="warning"
        dot
        >Changes 2 keys</CTag
      >
    </template>
    <CDescriptionList :column="2">
      <CDescriptionItem label="Interval">60 s → 15 s</CDescriptionItem>
      <CDescriptionItem label="Pause on lag">off → on</CDescriptionItem>
      <CDescriptionItem label="Target">Backup, Stockholm</CDescriptionItem>
      <CDescriptionItem label="Buckets">1,847</CDescriptionItem>
    </CDescriptionList>
    <template #footer>
      <CButton @click="compare = false">Cancel</CButton>
      <CButton
        variant="primary"
        @click="compare = false"
        >Apply policy</CButton
      >
    </template>
  </CModal>

  <CModal
    v-model:show="expired"
    title="Your session has expired"
    :closable="false"
    persistent
  >
    <CText tag="p">
      Sign in again to keep working; nothing you changed is lost.
    </CText>
    <template #footer>
      <CButton
        variant="primary"
        @click="signIn"
        >Sign in</CButton
      >
    </template>
  </CModal>
</template>

<style scoped>
  .modal-custom {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
</style>
