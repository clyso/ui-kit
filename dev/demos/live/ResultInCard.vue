<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCard,
    CDataTable,
    CResult,
    type TableColumn,
  } from '../../../src';
  import { BUCKETS, type Bucket } from '../table-data';

  const filtered = ref(true);

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'city', label: 'Region' },
  ];
</script>

<template>
  <div class="result-cards">
    <CCard title="Buckets">
      <CDataTable
        v-if="!filtered"
        :columns="columns"
        :rows="BUCKETS.slice(0, 4)"
        row-key="id"
        aria-label="Buckets"
      />
      <CResult
        v-else
        size="sm"
        icon="filter"
        title="No buckets match these filters"
      >
        Region is <b>Stockholm</b> and the search is <b>“photos”</b>.
        <template #actions>
          <CButton
            size="sm"
            @click="filtered = false"
            >Clear filters</CButton
          >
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
