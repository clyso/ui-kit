<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CProgress } from '../../../src';

  const STAGES = [
    'Connect to the cluster',
    'Check its health',
    'Choose the pools',
    'Set up replication',
    'Review and add',
  ];

  // The step goes from 1 to 5. The bar fills one segment for each step.
  const step = ref(3);
  const stage = computed(() => STAGES[step.value - 1]);
</script>

<template>
  <div class="progress-steps">
    <div class="progress-steps__flow">
      <CProgress
        :steps="STAGES.length"
        :percentage="(step / STAGES.length) * 100"
        :label="stage"
        size="lg"
      >
        <template #info>Step {{ step }} of {{ STAGES.length }}</template>
      </CProgress>
      <div class="progress-steps__buttons">
        <CButton
          size="sm"
          :disabled="step === 1"
          @click="step -= 1"
          >Back</CButton
        >
        <CButton
          size="sm"
          variant="solid"
          :disabled="step === STAGES.length"
          @click="step += 1"
          >Next</CButton
        >
      </div>
    </div>

    <CProgress
      :steps="6"
      :percentage="(4 / 6) * 100"
      color="error"
      label="Upgrade of Staging stopped at stage 4 of 6"
      :show-percentage="false"
    />
  </div>
</template>

<style scoped>
  .progress-steps {
    display: grid;
    gap: var(--space-6);
    width: min(420px, 100%);
  }

  .progress-steps__flow {
    display: grid;
    gap: var(--space-3);
  }

  .progress-steps__buttons {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
