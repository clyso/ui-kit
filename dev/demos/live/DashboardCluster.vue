<script setup lang="ts">
  import { ref, watch } from 'vue';
  import {
    CBarChart,
    CButton,
    CCard,
    CDashboard,
    CDataTable,
    CGauge,
    CHeatmap,
    CLineChart,
    CSpace,
    CSparkline,
    CStack,
    CStatCard,
    CTag,
    CText,
    CTitle,
    type DashboardItem,
    type TableColumn,
  } from '../../../src';
  import { BUCKET_SIZES, HOURS, REPLICATION, THROUGHPUT } from '../chart-data';

  // Where each block stands and how big it is: the list the app keeps.
  const FIRST_LAYOUT: DashboardItem[] = [
    { key: 'used', x: 0, y: 0, w: 3, h: 3, minW: 2, minH: 3, maxH: 4 },
    { key: 'objects', x: 3, y: 0, w: 3, h: 3, minW: 2, minH: 3, maxH: 4 },
    { key: 'iops', x: 6, y: 0, w: 3, h: 3, minW: 2, minH: 3, maxH: 4 },
    { key: 'latency', x: 9, y: 0, w: 3, h: 3, minW: 2, minH: 3, maxH: 4 },
    { key: 'throughput', x: 0, y: 3, w: 8, h: 6, minW: 4, minH: 4 },
    { key: 'capacity', x: 8, y: 3, w: 4, h: 6, minW: 3, minH: 5 },
    { key: 'buckets', x: 0, y: 9, w: 5, h: 6, minW: 4, minH: 5 },
    { key: 'replication', x: 5, y: 9, w: 7, h: 6, minW: 6, minH: 5 },
    { key: 'osds', x: 0, y: 15, w: 12, h: 5, minW: 6, minH: 4 },
  ];

  // Kept in the browser, so the layout is there after a reload. A saved
  // layout that lacks a block of today's is dropped.
  const STORAGE_KEY = 'demo-cluster-dashboard';

  function saved(): DashboardItem[] {
    try {
      const layout: unknown = JSON.parse(
        localStorage.getItem(STORAGE_KEY) ?? 'null',
      );

      if (
        Array.isArray(layout) &&
        FIRST_LAYOUT.every((block) =>
          layout.some((item: DashboardItem) => item.key === block.key),
        )
      ) {
        return layout as DashboardItem[];
      }
    } catch {
      // Not ours, or not JSON: start from the first layout.
    }

    return FIRST_LAYOUT;
  }

  const layout = ref(saved());
  const editing = ref(false);

  watch(layout, (value) =>
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value)),
  );

  function reset(): void {
    layout.value = FIRST_LAYOUT;
  }

  const iops = [
    31.2, 30.4, 29.8, 33.1, 38.6, 42.9, 45.1, 47.4, 44.8, 46.2, 49.0, 48.2,
  ];
  const latency = [4.1, 4.4, 4.0, 4.6, 5.2, 6.8, 7.4, 6.1, 5.3, 4.9, 4.6, 4.8];

  interface Osd {
    id: string;
    host: string;
    pool: string;
    state: 'up' | 'nearfull' | 'down';
    used: number;
    latency: number;
  }

  const OSD_COLUMNS: TableColumn<Osd>[] = [
    { key: 'id', label: 'OSD', type: 'id' },
    { key: 'host', label: 'Host' },
    { key: 'pool', label: 'Pool' },
    { key: 'state', label: 'State' },
    { key: 'used', label: 'Used', type: 'number', align: 'right' },
    { key: 'latency', label: 'Latency', type: 'number', align: 'right' },
  ];

  const OSDS: Osd[] = [
    {
      id: 'osd.17',
      host: 'fra-store-04',
      pool: 'hdd-frankfurt',
      state: 'nearfull',
      used: 87.4,
      latency: 38,
    },
    {
      id: 'osd.42',
      host: 'fra-store-09',
      pool: 'hdd-frankfurt',
      state: 'down',
      used: 71.0,
      latency: 0,
    },
    {
      id: 'osd.8',
      host: 'fra-store-02',
      pool: 'ssd-frankfurt',
      state: 'nearfull',
      used: 85.9,
      latency: 6,
    },
    {
      id: 'osd.63',
      host: 'sto-nvme-01',
      pool: 'nvme-stockholm',
      state: 'up',
      used: 79.2,
      latency: 2,
    },
  ];

  const STATE_TAG = {
    up: { color: 'success', label: 'Up' },
    nearfull: { color: 'warning', label: 'Near full' },
    down: { color: 'error', label: 'Down' },
  } as const;
</script>

<template>
  <CStack
    class="dashboard-cluster"
    gap="5"
  >
    <CSpace justify="space-between">
      <CStack gap="1">
        <CTitle :level="4">Frankfurt cluster</CTitle>
        <CText
          size="sm"
          tone="muted"
          >{{
            editing
              ? 'Drag a block by its grip to move it. Drag its bottom right corner to resize it.'
              : '9 blocks · last 24 h'
          }}</CText
        >
      </CStack>
      <CSpace>
        <CButton
          v-if="editing"
          variant="ghost"
          icon="refresh"
          @click="reset"
          >Reset layout</CButton
        >
        <CButton
          :variant="editing ? 'solid' : 'outline'"
          :icon="editing ? 'check' : 'edit'"
          @click="editing = !editing"
          >{{ editing ? 'Done' : 'Edit layout' }}</CButton
        >
      </CSpace>
    </CSpace>

    <CDashboard
      v-model:layout="layout"
      :editable="editing"
    >
      <template #item-used>
        <CStatCard
          label="Raw capacity used"
          :value="64.1"
          :precision="1"
          unit="%"
          delta="1.2 pp"
          trend="up"
          sentiment="bad"
          note="847 of 1,322 TiB"
        />
      </template>

      <template #item-objects>
        <CStatCard
          label="Objects"
          :value="1.24"
          :precision="2"
          unit="B"
          delta="18 M"
          trend="up"
          note="today"
        />
      </template>

      <template #item-iops="{ item }">
        <CStatCard
          label="Client IOPS"
          :value="48.2"
          :precision="1"
          unit="k"
          color="info"
          delta="6.4 k"
          trend="up"
          :note="item.h > 3 ? 'vs 1 h ago' : undefined"
        >
          <template #chart>
            <CSparkline
              :data="iops"
              area
            />
          </template>
        </CStatCard>
      </template>

      <template #item-latency="{ item }">
        <CStatCard
          label="Write latency p99"
          :value="4.8"
          :precision="1"
          unit="ms"
          color="success"
          delta="0.6 ms"
          trend="down"
          sentiment="good"
          :note="item.h > 3 ? 'vs 1 h ago' : undefined"
        >
          <template #chart>
            <CSparkline :data="latency" />
          </template>
        </CStatCard>
      </template>

      <template #item-throughput>
        <CCard
          title="Throughput"
          meta="MiB/s · 24 h"
        >
          <CLineChart
            :series="THROUGHPUT"
            :x-labels="HOURS"
            fill
            group="cluster"
          />
        </CCard>
      </template>

      <template #item-capacity>
        <CCard
          title="Capacity"
          meta="1,322 TiB raw"
        >
          <CStack align="center">
            <CGauge
              label="Storage used"
              :value="847"
              :max="1322"
              sub="847 / 1,322 TiB"
              :details="[
                { label: 'Used', value: '847.2 TiB' },
                { label: 'Free', value: '474.8 TiB' },
                { label: 'Near full at', value: '85% · 1,123.7 TiB' },
              ]"
            />
          </CStack>
        </CCard>
      </template>

      <template #item-buckets>
        <CCard
          title="Largest buckets"
          meta="TiB"
        >
          <CBarChart
            :data="BUCKET_SIZES"
            :limit="6"
          />
        </CCard>
      </template>

      <template #item-replication>
        <CCard
          title="Replication to Stockholm"
          meta="GiB per hour · 7 days"
        >
          <CHeatmap :data="REPLICATION" />
        </CCard>
      </template>

      <template #item-osds>
        <CCard
          title="OSDs to look at"
          :meta="`${OSDS.length} of 96`"
          flush
        >
          <CDataTable
            :columns="OSD_COLUMNS"
            :data="OSDS"
            row-key="id"
            aria-label="OSDs to look at"
          >
            <template #cell-state="{ row }">
              <CTag
                :color="STATE_TAG[row.state].color"
                dot
                >{{ STATE_TAG[row.state].label }}</CTag
              >
            </template>
            <template #cell-used="{ row }">{{ row.used }} %</template>
            <template #cell-latency="{ row }">{{
              row.state === 'down' ? '—' : `${row.latency} ms`
            }}</template>
          </CDataTable>
        </CCard>
      </template>
    </CDashboard>
  </CStack>
</template>

<style scoped>
  /* The whole width of the page, so the blocks have their columns. */
  .dashboard-cluster {
    width: 100%;
  }
</style>
