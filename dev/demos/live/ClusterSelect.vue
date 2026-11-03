<script setup lang="ts">
  import { ref } from 'vue';
  import { CSelect, type SelectValue } from '../../../src';

  const clusters = [
    { value: 'mcb-prod-eu-central', label: 'mcb-prod-eu-central', state: 'ok' },
    { value: 'mcb-dr-us-east', label: 'mcb-dr-us-east', state: 'warn' },
    {
      value: 'mcb-archive-eu-north',
      label: 'mcb-archive-eu-north',
      state: 'ok',
    },
    { value: 'mcb-edge-ap-south', label: 'mcb-edge-ap-south', state: 'err' },
  ];

  const stateOf = (value: SelectValue) =>
    clusters.find((cluster) => cluster.value === value)?.state;

  const cluster = ref<SelectValue | null>('mcb-prod-eu-central');
</script>

<template>
  <CSelect
    v-model="cluster"
    class="cluster-select"
    :options="clusters"
    filterable
    label="Cluster"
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
