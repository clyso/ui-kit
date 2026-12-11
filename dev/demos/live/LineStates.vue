<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CLineChart, type LineSeries } from '../../../src';
  import { HOURS, THROUGHPUT, WITH_GAP } from '../chart-data';

  // The series are known, their readings not yet: a skeleton for two
  // seconds, then the day. "Next reading" fetches one more: the lines stay,
  // dimmed, and move on without replaying the build.
  const loading = ref(true);
  const live = ref<LineSeries[]>(
    THROUGHPUT.slice(0, 2).map((series) => ({ ...series, data: [] })),
  );
  // The times move on with the readings: each new one an hour later.
  const hours = ref([...HOURS]);
  let hour = 1;
  let timer = setTimeout(() => {
    live.value = THROUGHPUT.slice(0, 2);
    loading.value = false;
  }, 2000);

  onBeforeUnmount(() => clearTimeout(timer));

  function next(): void {
    loading.value = true;
    timer = setTimeout(() => {
      hours.value = [
        ...hours.value.slice(1),
        `${String(hour++ % 24).padStart(2, '0')}:00`,
      ];
      live.value = live.value.map((series) => {
        const last = series.data[series.data.length - 1] ?? 0;

        return {
          ...series,
          data: [
            ...series.data.slice(1),
            Math.max(0, last + Math.round((Math.random() - 0.5) * 120)),
          ],
        };
      });
      loading.value = false;
    }, 1000);
  }
</script>

<template>
  <div class="line-states">
    <section>
      <CLineChart
        title="Throughput · 24 h · MiB/s"
        :series="live"
        :x-labels="hours"
        :loading="loading"
      />
      <CButton
        size="sm"
        :disabled="loading"
        @click="next"
        >Next reading</CButton
      >
    </section>
    <CLineChart
      title="Throughput · Vienna · MiB/s"
      :series="WITH_GAP"
      :x-labels="HOURS"
    />
    <CLineChart
      title="Throughput · Helsinki · MiB/s"
      :series="[{ name: 'Helsinki', data: [] }]"
      :x-labels="HOURS"
      empty-text="No throughput in the last 24 h"
    />
  </div>
</template>

<style scoped>
  .line-states {
    display: grid;
    gap: var(--space-7);
    width: 100%;
  }

  .line-states section {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
  }

  .line-states section > :first-child {
    justify-self: stretch;
  }
</style>
