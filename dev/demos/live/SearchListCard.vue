<script setup lang="ts">
  import { ref } from 'vue';
  import { CCard, CSearchList, type SelectValue } from '../../../src';
  import { CLUSTERS } from '../select-data';

  const cluster = ref<SelectValue | null>('production');
</script>

<template>
  <CCard
    class="search-card"
    title="Clusters"
    flush
  >
    <CSearchList
      v-model="cluster"
      :options="CLUSTERS"
      placeholder="Search clusters or cities"
      :max-height="240"
    />
  </CCard>
</template>

<style scoped>
  .search-card {
    width: min(360px, 100%);
  }
</style>
