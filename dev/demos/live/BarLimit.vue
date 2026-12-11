<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CBarChart, CButton, CResult, type BarItem } from '../../../src';
  import { ALL_BUCKETS, BUCKET_SIZES } from '../chart-data';

  const buckets = ref<BarItem[]>([]);

  // The first load has no rows yet: skeleton rows. Reload keeps them on
  // screen, dimmed, until the new values come.
  const loading = ref(true);
  const storage = ref<BarItem[]>([]);
  let timer = setTimeout(() => {
    storage.value = BUCKET_SIZES;
    loading.value = false;
  }, 1500);

  onBeforeUnmount(() => clearTimeout(timer));

  function reload(): void {
    loading.value = true;
    timer = setTimeout(() => (loading.value = false), 1500);
  }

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
        :data="ALL_BUCKETS"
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
      :data="TIERS"
      :sort="false"
    />
    <section>
      <CBarChart
        title="Storage by bucket · TiB"
        :data="storage"
        :loading="loading"
      />
      <CButton
        size="sm"
        icon="refresh"
        :disabled="loading"
        @click="reload"
        >Reload</CButton
      >
    </section>
    <CBarChart
      title="Storage by bucket · Oslo"
      :data="buckets"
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
