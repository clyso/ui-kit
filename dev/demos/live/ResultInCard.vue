<script setup lang="ts">
  import { CButton, CCard, CResult } from '../../../src';
</script>

<template>
  <div class="result-cards">
    <CCard title="Buckets">
      <CResult
        size="sm"
        icon="filter"
        title="No buckets match these filters"
      >
        Region is <b>Stockholm</b> and the search is <b>“photos”</b>.
        <template #actions>
          <CButton size="sm">Clear filters</CButton>
        </template>
      </CResult>
    </CCard>

    <CCard title="Tasks">
      <CResult
        size="sm"
        icon="clock"
        title="No tasks yet"
        description="Tasks you start on this cluster show up here."
      />
    </CCard>
  </div>
</template>

<style scoped>
  .result-cards {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
    gap: var(--space-4);
    width: 100%;
  }
</style>
