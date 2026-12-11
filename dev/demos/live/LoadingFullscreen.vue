<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CLoading, CProgress } from '../../../src';

  const switching = ref(false);
  const restoring = ref(false);
  const restored = ref(0);
  let timer = 0;

  // Every page shows the cluster in scope: nothing can be done until the
  // other one has answered.
  function switchCluster(): void {
    switching.value = true;
    timer = window.setTimeout(() => {
      switching.value = false;
    }, 2500);
  }

  // A restore replaces what every page shows, and says how far it is.
  function restore(): void {
    restoring.value = true;
    restored.value = 0;
    timer = window.setInterval(() => {
      restored.value = Math.min(100, restored.value + 6 + Math.random() * 8);

      if (restored.value >= 100) {
        window.clearInterval(timer);
        restoring.value = false;
      }
    }, 350);
  }

  onBeforeUnmount(() => {
    window.clearTimeout(timer);
    window.clearInterval(timer);
  });
</script>

<template>
  <div class="loading-fullscreen">
    <CButton
      size="sm"
      icon="cluster"
      @click="switchCluster"
      >Switch to ceph-prod-2</CButton
    >
    <CButton
      size="sm"
      icon="refresh"
      @click="restore"
      >Restore the cluster config</CButton
    >

    <CLoading
      :loading="switching"
      label="Switching to ceph-prod-2"
      size="lg"
      fullscreen
    />

    <CLoading
      :loading="restoring"
      label="Restoring the config from 14:02"
      size="lg"
      fullscreen
    >
      <template #indicator>
        <CProgress
          class="loading-fullscreen__bar"
          :percentage="restored"
          size="lg"
          processing
          aria-label="Restore"
        />
      </template>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-fullscreen {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  /* The indicator is as wide as its content: the bar is given its own. */
  .loading-fullscreen__bar {
    width: min(320px, 70vw);
  }
</style>
