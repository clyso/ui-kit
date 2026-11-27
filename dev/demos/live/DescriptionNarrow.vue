<script setup lang="ts">
  import { CDescriptionItem, CDescriptionList } from '../../../src';
</script>

<template>
  <div class="description-narrow">
    <CDescriptionList
      title="Bucket"
      size="sm"
    >
      <CDescriptionItem label="Owner">Anna Schmidt</CDescriptionItem>
      <CDescriptionItem label="Cluster">Production, Frankfurt</CDescriptionItem>
      <CDescriptionItem
        label="Bucket ID"
        type="id"
        >b-7d4f01-9a2c-4e11-b0d3</CDescriptionItem
      >
      <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
    </CDescriptionList>
  </div>
</template>

<style scoped>
  /* A side panel's width; drag the corner past 400 px and back. */
  .description-narrow {
    box-sizing: border-box;
    width: 340px;
    min-width: 220px;
    max-width: 100%;
    padding: var(--space-4);
    overflow: hidden;
    resize: horizontal;
    border: var(--bw-hair) dashed var(--border);
  }
</style>
