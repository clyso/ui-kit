<script setup lang="ts">
  import { CDescriptionItem, CDescriptionList } from '../../../src';

  const SIZES = ['sm', 'md', 'lg'] as const;
</script>

<template>
  <div class="description-sizes">
    <CDescriptionList
      v-for="size in SIZES"
      :key="size"
      :title="size"
      :size="size"
    >
      <CDescriptionItem label="Owner">Anna Schmidt</CDescriptionItem>
      <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
      <CDescriptionItem label="Size">412.6 GB</CDescriptionItem>
    </CDescriptionList>
  </div>
</template>

<style scoped>
  /* One under another, each wide enough to keep its labels on the left. */
  .description-sizes {
    display: grid;
    gap: var(--space-6);
    width: min(480px, 100%);
  }
</style>
