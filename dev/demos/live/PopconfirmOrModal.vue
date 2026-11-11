<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CField,
    CInput,
    CModal,
    CPopconfirm,
    useToast,
  } from '../../../src';

  const toast = useToast();
  const show = ref(false);
  const typed = ref('');

  function open(): void {
    typed.value = '';
    show.value = true;
  }
</script>

<template>
  <div class="popconfirm-or-modal">
    <!-- One small thing, said in one line: ask where it was clicked. -->
    <CPopconfirm
      title="Remove tag env=staging?"
      confirm-text="Remove"
      type="danger"
      @confirm="toast.success('Tag removed')"
    >
      <CButton
        size="sm"
        icon="x"
        >env=staging</CButton
      >
    </CPopconfirm>

    <!-- Data lost for good, consequences to read, a name to type: a modal. -->
    <CButton
      variant="danger-outline"
      @click="open"
      >Delete bucket Photos</CButton
    >

    <CModal
      v-model:show="show"
      title="Delete the Photos bucket?"
      danger
    >
      <p>
        All 1,204 files in <b>Photos</b> are deleted, with every version of
        them. This cannot be undone.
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
  </div>
</template>

<style scoped>
  .popconfirm-or-modal {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }
</style>
