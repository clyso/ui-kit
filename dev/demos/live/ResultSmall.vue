<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CResult, CSelect } from '../../../src';

  const cluster = ref<string | null>(null);
  const OPTIONS = [
    { value: 'frankfurt', label: 'Frankfurt' },
    { value: 'stockholm', label: 'Stockholm' },
  ];
</script>

<template>
  <div class="result-small">
    <CField label="Cluster">
      <CSelect
        v-model="cluster"
        :options="OPTIONS"
        filterable
        placeholder="Type “oslo”"
      />
    </CField>

    <div class="result-small__widget">
      <CResult
        size="xs"
        illustration="empty"
        title="No alerts in the last hour"
      />
    </div>
  </div>
</template>

<style scoped>
  .result-small {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--space-5);
    align-items: start;
    width: 100%;
  }

  .result-small__widget {
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }
</style>
