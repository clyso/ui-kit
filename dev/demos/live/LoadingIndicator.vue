<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import {
    CButton,
    CDescriptionItem,
    CDescriptionList,
    CLoading,
    CProgress,
  } from '../../../src';

  const restoring = ref(false);
  const restored = ref(0);
  let timer = 0;

  // The restore reports how far it is: a bar with its percentage says more
  // than a spinner.
  function restore(): void {
    if (restoring.value) {
      return;
    }

    restoring.value = true;
    restored.value = 0;
    timer = window.setInterval(() => {
      restored.value = Math.min(100, restored.value + 7 + Math.random() * 9);

      if (restored.value >= 100) {
        window.clearInterval(timer);
        restoring.value = false;
      }
    }, 400);
  }

  onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <div class="loading-indicator">
    <CButton
      size="sm"
      icon="refresh"
      @click="restore"
      >Restore from 14:02</CButton
    >

    <CLoading
      :loading="restoring"
      label="Restoring photos"
    >
      <CDescriptionList>
        <CDescriptionItem label="Bucket">photos</CDescriptionItem>
        <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
        <CDescriptionItem label="Size">412 GB</CDescriptionItem>
        <CDescriptionItem label="Snapshot">Today, 14:02</CDescriptionItem>
      </CDescriptionList>

      <template #indicator>
        <CProgress
          class="loading-indicator__bar"
          :percentage="restored"
          processing
          aria-label="Restore"
        />
      </template>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-indicator {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: min(100%, 480px);
  }

  .loading-indicator > :last-child {
    width: 100%;
  }

  /* The indicator is as wide as its content: the bar is given its own. */
  .loading-indicator__bar {
    width: 200px;
  }
</style>
