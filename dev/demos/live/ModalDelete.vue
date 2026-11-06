<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CField, CInput, CModal } from '../../../src';

  const show = ref(false);
  const typed = ref('');

  function open(): void {
    typed.value = '';
    show.value = true;
  }
</script>

<template>
  <CButton
    variant="danger-outline"
    @click="open"
    >Delete bucket</CButton
  >

  <CModal
    v-model:show="show"
    title="Delete the Photos bucket?"
    danger
  >
    <p>
      All 1,204 files in <b>Photos</b> are deleted, with every version of them.
      This cannot be undone.
    </p>
    <CField label="Type the bucket’s name to confirm">
      <CInput
        v-model="typed"
        placeholder="Photos"
      />
    </CField>
    <template #footer>
      <CButton @click="show = false">Cancel</CButton>
      <CButton
        variant="danger"
        :disabled="typed !== 'Photos'"
        @click="show = false"
        >Delete bucket</CButton
      >
    </template>
  </CModal>
</template>
