<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopconfirm, CSwitch, CText, useToast } from '../../../src';

  const toast = useToast();
  // When this is off, the delete runs at once, without asking.
  const ask = ref(true);

  function remove(): void {
    toast.success('Snapshot deleted');
  }
</script>

<template>
  <div class="popconfirm-parts">
    <CPopconfirm
      title="Remove the tag team:billing?"
      confirm-text="Remove"
      cancel-text="Keep it"
      :show-arrow="false"
      placement="bottom-start"
      @confirm="toast.success('Tag removed')"
    >
      <template #description>
        <CText strong>14 buckets</CText> have this tag. Their cost reports will
        no longer show the team.
      </template>
      <CButton
        variant="soft"
        icon="tag"
        >Remove tag</CButton
      >
    </CPopconfirm>

    <CPopconfirm
      title="Delete snapshot 2026-11-24?"
      confirm-text="Delete"
      danger
      :disabled="!ask"
      @confirm="remove"
    >
      <CButton
        variant="outline"
        color="error"
        icon="trash"
        @click="!ask && remove()"
        >Delete snapshot</CButton
      >
    </CPopconfirm>
    <CSwitch v-model="ask">Ask before deleting</CSwitch>
  </div>
</template>

<style scoped>
  .popconfirm-parts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }
</style>
