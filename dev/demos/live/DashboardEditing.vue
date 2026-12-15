<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CCard,
    CCodeBlock,
    CDashboard,
    CLineChart,
    CStack,
    CStatCard,
    CSwitch,
    type DashboardItem,
  } from '../../../src';
  import { GATEWAY_LATENCY, HOURS } from '../chart-data';

  const editing = ref(true);
  const layout = ref<DashboardItem[]>([
    { key: 'requests', x: 0, y: 0, w: 4, h: 3 },
    { key: 'errors', x: 0, y: 3, w: 4, h: 3 },
    { key: 'latency', x: 4, y: 0, w: 8, h: 6 },
  ]);

  // What comes back through `v-model:layout`: store it as it is.
  const stored = computed(() =>
    layout.value
      .map(({ key, x, y, w, h }) => JSON.stringify({ key, x, y, w, h }))
      .join('\n'),
  );
</script>

<template>
  <CStack class="dashboard-editing">
    <CSwitch
      v-model="editing"
      label="Edit layout"
    />

    <CDashboard
      v-model:layout="layout"
      :editable="editing"
    >
      <template #item-requests>
        <CStatCard
          label="Requests"
          :value="18.4"
          :precision="1"
          unit="k/s"
          note="all gateways"
        />
      </template>
      <template #item-errors>
        <CStatCard
          label="5xx responses"
          :value="0.02"
          :precision="2"
          unit="%"
          color="success"
          note="last 15 min"
        />
      </template>
      <template #item-latency>
        <CCard
          title="Gateway latency"
          meta="p99 · ms"
        >
          <CLineChart
            :series="GATEWAY_LATENCY"
            :x-labels="HOURS"
            fill
          />
        </CCard>
      </template>
    </CDashboard>

    <CCodeBlock
      :code="stored"
      language="json"
      title="v-model:layout"
      :copyable="false"
    />
  </CStack>
</template>

<style scoped>
  .dashboard-editing {
    width: 100%;
  }
</style>
