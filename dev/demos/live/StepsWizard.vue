<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CSteps, type StepItem } from '../../../src';

  const current = ref(2);
  const reached = ref(2);
  const failed = ref(false);

  const steps = (): StepItem[] =>
    [
      {
        title: 'Connect source',
        description: 'Frankfurt, its endpoint and key',
      },
      { title: 'Scan buckets', description: '1,847 buckets · 412 K objects' },
      { title: 'Map targets', description: 'A target for each bucket' },
      { title: 'Review', description: 'Check the plan before it runs' },
      { title: 'Start migration', description: 'Runs in the background' },
    ].map((step, index) => ({ ...step, disabled: index > reached.value }));

  function next(): void {
    current.value = Math.min(current.value + 1, 4);
    reached.value = Math.max(reached.value, current.value);
    failed.value = false;
  }

  function back(): void {
    current.value -= 1;
    failed.value = false;
  }
</script>

<template>
  <div class="steps-wizard">
    <CSteps
      v-model:current="current"
      :steps="steps()"
      :status="failed ? 'error' : 'process'"
      label="Migration"
      clickable
    />

    <div class="steps-wizard__actions">
      <CButton
        :disabled="current === 0"
        @click="back"
        >Back</CButton
      >
      <CButton @click="failed = !failed">{{
        failed ? 'Clear the error' : 'Fail this step'
      }}</CButton>
      <CButton
        variant="primary"
        :disabled="current === 4"
        @click="next"
        >Next</CButton
      >
    </div>

    <CSteps
      class="steps-wizard__vertical"
      :current="1"
      :steps="[
        {
          title: 'Prepare the cluster',
          description: 'Noout set, balancer off',
        },
        { title: 'Upgrade managers', description: '3 managers, one at a time' },
        {
          title: 'Upgrade storage',
          description: '48 servers, a room at a time',
        },
        { title: 'Finish', description: 'Noout cleared, balancer on' },
      ]"
      label="Upgrade"
      vertical
    />
  </div>
</template>

<style scoped>
  .steps-wizard {
    display: grid;
    gap: var(--space-6);
    width: 100%;
  }

  .steps-wizard__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }

  .steps-wizard__vertical {
    max-width: 360px;
  }
</style>
