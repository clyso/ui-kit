<script setup lang="ts">
  import { CText, CTitle } from '../../../src';

  const LEVELS = [
    { level: 1, size: 26 },
    { level: 2, size: 22 },
    { level: 3, size: 20 },
    { level: 4, size: 18 },
    { level: 5, size: 16 },
    { level: 6, size: 14 },
  ] as const;
</script>

<template>
  <div class="type-sample">
    <div
      v-for="{ level, size } in LEVELS"
      :key="level"
      class="type-sample__row"
    >
      <CText
        class="type-sample__label"
        mono
        size="sm"
        >level {{ level }} · {{ size }} px</CText
      >
      <div class="type-sample__both">
        <CTitle :level="level">Replication policies</CTitle>
        <CTitle
          :level="level"
          font="sans"
          >Replication policies</CTitle
        >
      </div>
    </div>
  </div>
</template>

<style scoped>
  .type-sample {
    display: grid;
    gap: var(--space-5);
  }

  .type-sample__row {
    display: grid;
    grid-template-columns: 140px minmax(0, 1fr);
    gap: var(--space-4);
    align-items: baseline;
  }

  .type-sample__both {
    display: grid;
    gap: var(--space-2);
    min-width: 0;
    overflow-wrap: anywhere;
  }

  @media (max-width: 640px) {
    .type-sample__row {
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-1);
    }
  }
</style>
