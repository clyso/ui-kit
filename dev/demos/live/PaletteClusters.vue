<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CCommandPalette,
    CText,
    type SelectOption,
    type SelectValue,
  } from '../../../src';

  // A switcher between a hundred clusters. The rows are small (`sm`), and the
  // current cluster, set by `v-model`, has a tick.
  const REGIONS = ['Frankfurt', 'Stockholm', 'Lisbon', 'Vienna', 'Oslo'];
  const KINDS = ['prod', 'stage', 'archive', 'backup', 'lab'];

  const CLUSTERS: SelectOption[] = Array.from({ length: 100 }, (_, i) => ({
    value: `c-${i}`,
    label: `ceph-${KINDS[i % KINDS.length]}-${String(i).padStart(3, '0')}`,
    description: REGIONS[(i * 7) % REGIONS.length],
  }));

  const show = ref(false);
  const cluster = ref<SelectValue | null>('c-42');

  const name = computed(
    () => CLUSTERS.find((option) => option.value === cluster.value)?.label,
  );
</script>

<template>
  <div class="palette-demo">
    <CButton
      icon="cluster"
      @click="show = true"
      >Switch cluster</CButton
    >
    <CText>
      You are in <CText strong>{{ name }}</CText
      >.
    </CText>
  </div>

  <CCommandPalette
    v-model:show="show"
    v-model="cluster"
    :options="CLUSTERS"
    size="sm"
    placeholder="Search clusters by name or city"
    :hotkey="false"
  />
</template>

<style scoped>
  .palette-demo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }
</style>
