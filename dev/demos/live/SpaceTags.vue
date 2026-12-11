<script setup lang="ts">
  import { CCard, CSpace, CTag } from '../../../src';

  const labels = [
    'env:production',
    'team:storage',
    'region:eu-central',
    'tier:hot',
    'backup:daily',
    'owner:anna',
  ];
</script>

<template>
  <CCard
    title="Labels"
    :meta="String(labels.length)"
    class="space-tags"
  >
    <CSpace gap="1">
      <CTag
        v-for="label in labels"
        :key="label"
        >{{ label }}</CTag
      >
    </CSpace>
  </CCard>
</template>

<style scoped>
  .space-tags {
    width: min(320px, 100%);
  }
</style>
