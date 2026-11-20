<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDialog } from '../../../src';

  const show = ref(false);
  const busy = ref(false);

  async function revoke(): Promise<void> {
    busy.value = true;
    await new Promise((done) => setTimeout(done, 1200));
    busy.value = false;
    show.value = false;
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
    :loading="busy"
    @confirm="revoke"
  />
</template>
