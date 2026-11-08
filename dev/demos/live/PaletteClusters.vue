<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CCommandPalette, type SelectValue } from '../../../src';
  import { CLUSTERS } from '../select-data';

  const show = ref(false);
  const cluster = ref<SelectValue | null>('production');

  const name = computed(
    () =>
      CLUSTERS.flatMap((entry) =>
        entry.type === 'group' ? entry.children : [entry],
      ).find((option) => option.value === cluster.value)?.label,
  );
</script>

<template>
  <div class="palette-demo">
    <CButton
      icon="search"
      @click="show = true"
      >Search clusters</CButton
    >
    <span class="palette-demo__note">
      or press ⌘K (Ctrl+K). You are in <b>{{ name }}</b
      >.
    </span>
  </div>

  <CCommandPalette
    v-model:show="show"
    v-model="cluster"
    :options="CLUSTERS"
    placeholder="Search clusters or cities"
  />
</template>

<style scoped>
  .palette-demo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
  }

  .palette-demo__note {
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
