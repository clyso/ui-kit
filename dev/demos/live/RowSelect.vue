<script setup lang="ts">
  import { CCheckboxGroup, CCheckbox, type ChoiceValue } from '../../../src';

  const CLUSTERS = [
    { name: 'mcb-prod', meta: '14 OSDs · HEALTH_OK' },
    { name: 'mcb-dr', meta: '9 OSDs · HEALTH_WARN' },
    { name: 'lab-1', meta: '3 OSDs · HEALTH_OK' },
  ];

  const picked = defineModel<ChoiceValue[]>({ default: () => ['mcb-dr'] });
</script>

<template>
  <CCheckboxGroup
    v-model="picked"
    class="rows"
    label="Clusters to upgrade"
  >
    <div
      v-for="cluster in CLUSTERS"
      :key="cluster.name"
      class="rows__row"
    >
      <CCheckbox
        :value="cluster.name"
        :label="`Select ${cluster.name}`"
      />
      <span class="rows__name">{{ cluster.name }}</span>
      <span class="rows__meta">{{ cluster.meta }}</span>
    </div>
  </CCheckboxGroup>
</template>

<style scoped>
  .rows {
    gap: 0;
    align-items: stretch;
    width: min(420px, 100%);
    font-size: var(--fs-sm);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .rows__row {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    padding: var(--space-3) var(--space-4);
  }

  .rows__row + .rows__row {
    border-top: var(--bw-hair) solid var(--border);
  }

  .rows__name {
    color: var(--fg-1);
  }

  .rows__meta {
    margin-left: auto;
    color: var(--fg-3);
  }
</style>
