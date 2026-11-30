<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDialog } from '../../../src';

  const show = ref(false);

  // A promise: the button spins while it runs, and the dialog closes when
  // it resolves.
  async function revoke(): Promise<void> {
    await new Promise((done) => setTimeout(done, 1200));
  }
</script>

<template>
  <CButton @click="show = true">Revoke key</CButton>

  <CDialog
    v-model:show="show"
    title="Revoke access key AKIA…3F2Q?"
    description="Applications using it stop working at once."
    confirm-text="Revoke key"
    danger
    @confirm="revoke"
  />
</template>
