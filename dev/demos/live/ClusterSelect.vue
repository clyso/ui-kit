<script setup lang="ts">
  import { ref } from 'vue';
  import { CSelect, type SelectValue } from '../../../src';

  const clusters = [
    { value: 'production', label: 'Production', state: 'ok' },
    { value: 'staging', label: 'Staging', state: 'warn' },
    { value: 'backup', label: 'Backup', state: 'ok' },
    { value: 'analytics', label: 'Analytics', state: 'err' },
  ];

  const stateOf = (value: SelectValue) =>
    clusters.find((cluster) => cluster.value === value)?.state;

  const cluster = ref<SelectValue | null>('production');
</script>

<template>
  <CSelect
    v-model="cluster"
    class="cluster-select"
    :options="clusters"
    filterable
    aria-label="Cluster"
  >
    <template #option="{ option }">
      <span
        class="cluster-select__dot"
        :class="`cluster-select__dot--${stateOf(option.value)}`"
      ></span>
      {{ option.label }}
    </template>
  </CSelect>
</template>

<style scoped>
  .cluster-select {
    width: min(280px, 100%);
  }

  .cluster-select__dot {
    flex: none;
    width: 6px;
    height: 6px;
    background: var(--success);
    border-radius: 50%;
  }

  .cluster-select__dot--warn {
    background: var(--warning);
  }

  .cluster-select__dot--err {
    background: var(--error);
  }
</style>
