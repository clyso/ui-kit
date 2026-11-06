<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CModal } from '../../../src';

  const show = ref(false);
</script>

<template>
  <CButton @click="show = true">Pause replication</CButton>

  <CModal
    v-model:show="show"
    title="Pause replication?"
  >
    <p>
      New files keep arriving in <b>Production</b> but are not copied to
      <b>Backup</b> until you resume. Backup falls further behind while paused.
    </p>
    <template #footer>
      <CButton @click="show = false">Cancel</CButton>
      <CButton
        variant="primary"
        @click="show = false"
        >Pause replication</CButton
      >
    </template>
  </CModal>
</template>
