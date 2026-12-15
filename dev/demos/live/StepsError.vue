<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CSteps } from '../../../src';

  // A failed check stops the flow. The step turns red and shows the reason
  // under its title. Retry runs the check again.
  const current = ref(1);
  const failed = ref(true);
  const checking = ref(false);

  function retry(): void {
    checking.value = true;
    setTimeout(() => {
      checking.value = false;
      failed.value = false;
      current.value = 2;
    }, 800);
  }

  function reset(): void {
    current.value = 1;
    failed.value = true;
  }
</script>

<template>
  <div class="steps-error">
    <CSteps
      :model-value="current"
      :status="failed ? 'error' : 'process'"
      :items="[
        { title: 'Endpoint', description: 's3.eu-central.clyso.cloud' },
        {
          title: 'Credentials',
          description: failed
            ? 'The key was refused: 403 Forbidden'
            : 'Accepted',
        },
        { title: 'Connected' },
      ]"
      aria-label="Connect a cluster"
    />

    <div class="steps-error__actions">
      <CButton
        v-if="failed"
        variant="solid"
        :loading="checking"
        @click="retry"
        >Retry</CButton
      >
      <CButton
        v-else
        @click="reset"
        >Show the error again</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  .steps-error {
    display: grid;
    gap: var(--space-5);
    width: 100%;
  }

  .steps-error__actions {
    display: flex;
    justify-content: flex-end;
  }
</style>
