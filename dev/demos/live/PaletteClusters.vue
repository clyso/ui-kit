<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CCommandPalette,
    type SelectOption,
    type SelectValue,
  } from '../../../src';

  // A switcher over a hundred clusters: `sm` rows, the current one ticked
  // through `v-model`.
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
    <span class="palette-demo__note">
      You are in <b>{{ name }}</b
      >.
    </span>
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

  .palette-demo__note {
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
