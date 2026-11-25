<script setup lang="ts">
  import { ref } from 'vue';
  import { CBarChart, CButton, CResult, type BarItem } from '../../../src';
  import { ALL_BUCKETS, BUCKET_SIZES } from '../chart-data';

  const buckets = ref<BarItem[]>([]);

  // The order the app gives: the tiers from hot to cold, not by size.
  const TIERS = [
    { label: 'NVMe', value: 96 },
    { label: 'SSD', value: 412 },
    { label: 'HDD', value: 1322 },
    { label: 'Tape', value: 0 },
  ];
</script>

<template>
  <div class="bar-limit">
    <section>
      <CBarChart
        title="Top 5 buckets · TiB"
        :items="ALL_BUCKETS"
        :limit="5"
        :format="(value) => `${value} TiB`"
      />
      <CButton
        variant="link"
        size="sm"
        to="/CDataTable"
        >All 12 buckets</CButton
      >
    </section>
    <CBarChart
      title="Capacity by tier · TiB"
      :items="TIERS"
      :sort="false"
    />
    <CBarChart
      title="Storage by bucket · TiB"
      :items="[]"
      loading
    />
    <CBarChart
      title="Storage by bucket · Oslo"
      :items="buckets"
    >
      <template #empty>
        <CResult
          size="sm"
          icon="buckets"
          title="No buckets yet"
          description="A bucket holds the files of one app or team."
        >
          <template #actions>
            <CButton
              size="sm"
              icon="add"
              @click="buckets = BUCKET_SIZES.slice(0, 4)"
              >Add buckets</CButton
            >
          </template>
        </CResult>
      </template>
    </CBarChart>
  </div>
</template>

<style scoped>
  .bar-limit {
    display: grid;
    gap: var(--space-7);
    width: 100%;
    max-width: 560px;
  }

  .bar-limit section {
    display: grid;
    gap: var(--space-2);
    justify-items: start;
  }

  .bar-limit section > :first-child {
    justify-self: stretch;
  }
</style>
