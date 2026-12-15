<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CSteps } from '../../../src';

  // Following a long operation. The steps only show how far it has got, and
  // nobody clicks them. Here a button stands in for the operation moving on.
  const PHASES = [
    { title: 'Prepare the cluster', description: 'Noout set, balancer off' },
    { title: 'Upgrade managers', description: '3 managers, one at a time' },
    { title: 'Upgrade storage', description: '48 servers, a room at a time' },
    { title: 'Finish', description: 'Noout cleared, balancer on' },
  ];
  const current = ref(1);
</script>

<template>
  <div class="steps-progress">
    <CSteps
      :model-value="current"
      :items="PHASES"
      aria-label="Upgrade to 18.2.4"
      vertical
    />
    <div class="steps-progress__actions">
      <CButton
        size="sm"
        @click="current = current >= PHASES.length ? 0 : current + 1"
        >{{ current >= PHASES.length ? 'Run it again' : 'Next phase' }}</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  .steps-progress {
    display: grid;
    gap: var(--space-4);
    justify-items: start;
    max-width: 420px;
  }
</style>
