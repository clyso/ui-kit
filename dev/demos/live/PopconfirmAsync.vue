<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopconfirm, useToast } from '../../../src';

  const toast = useToast();
  const failNext = ref(true);

  // Your API call goes here. This one fails the first time, to show that the
  // panel stays open so the operator can try again.
  function deleteSnapshot(): Promise<void> {
    return new Promise((resolve, reject) => {
      window.setTimeout(() => {
        if (failNext.value) {
          failNext.value = false;
          toast.error('The cluster did not answer. Try again.');
          reject(new Error('timeout'));
        } else {
          toast.success('Snapshot daily-2026-11-11 deleted');
          resolve();
        }
      }, 1200);
    });
  }
</script>

<template>
  <CPopconfirm
    title="Delete snapshot daily-2026-11-11?"
    confirm-text="Delete"
    danger
    @confirm="deleteSnapshot"
  >
    <CButton
      variant="outline"
      color="error"
      icon="trash"
      >Delete snapshot</CButton
    >
  </CPopconfirm>
</template>
