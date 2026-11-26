<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CModal, CText } from '../../../src';

  const show = ref(false);
  const restarting = ref(false);

  function restart(): void {
    restarting.value = true;
    setTimeout(() => {
      restarting.value = false;
      show.value = false;
    }, 2500);
  }
</script>

<template>
  <CButton @click="show = true">Restart server</CButton>

  <CModal
    v-model:show="show"
    eyebrow="Production · server"
    title="Restart oslo-3?"
    description="It is back in about two minutes."
    :persistent="restarting"
  >
    <CText tag="p">
      The server restarts so its new settings take effect. Its copies are served
      by the other two servers meanwhile; nothing is lost.
    </CText>
    <template #footer>
      <CButton
        :disabled="restarting"
        @click="show = false"
        >Cancel</CButton
      >
      <CButton
        variant="primary"
        :loading="restarting"
        @click="restart"
        >Restart</CButton
      >
    </template>
  </CModal>
</template>
