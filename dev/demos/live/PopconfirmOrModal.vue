<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CDialog, CPopconfirm, CText, useToast } from '../../../src';

  const toast = useToast();
  const show = ref(false);

  // The dialog closes by itself when the user confirms.
  function remove(): void {
    toast.success('Bucket Photos deleted');
  }
</script>

<template>
  <div class="popconfirm-or-modal">
    <!-- A small action that one line can explain: ask right where the user clicked. -->
    <CPopconfirm
      title="Remove tag env=staging?"
      confirm-text="Remove"
      danger
      @confirm="toast.success('Tag removed')"
    >
      <CButton
        size="sm"
        icon="x"
        >env=staging</CButton
      >
    </CPopconfirm>

    <!-- Data lost for good, consequences to read and a name to type: use a dialog. -->
    <CButton
      variant="outline"
      color="error"
      @click="show = true"
      >Delete bucket Photos</CButton
    >

    <CDialog
      v-model:show="show"
      title="Delete the Photos bucket?"
      danger
      confirm-name="Photos"
      confirm-text="Delete bucket"
      @confirm="remove"
    >
      <CText tag="p">
        All 1,204 files in
        <CText
          tone="strong"
          strong
          >Photos</CText
        >
        will be deleted, with all their versions. This cannot be undone.
      </CText>
    </CDialog>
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
