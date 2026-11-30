<script setup lang="ts">
  import {
    CDataTable,
    CLineChart,
    CStatCard,
    CTag,
    type TableColumn,
  } from '../../src';
  import { HOURS, THROUGHPUT } from '../demos/chart-data';
  import { BUCKETS, STATUS_TAGS, type Bucket } from '../demos/table-data';

  // A console's page in the layout's preview, for the README's picture:
  // a cluster's numbers, its traffic over a day, its buckets.
  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket', sortable: true },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner' },
    {
      key: 'objects',
      label: 'Objects',
      type: 'number',
      align: 'right',
      sortable: true,
      format: (value) => Number(value).toLocaleString('en'),
    },
  ];
</script>

<template>
  <div class="console-body">
    <div class="console-body__stats">
      <CStatCard
        label="Raw capacity"
        value="2.4"
        unit="PiB"
        delta="+3.1%"
        trend="up"
      />
      <CStatCard
        label="Used"
        value="61"
        unit="%"
        color="warning"
        note="Alert at 80 %"
      />
      <CStatCard
        label="OSDs up"
        value="312 / 312"
        color="success"
      />
      <CStatCard
        label="Throughput"
        value="680"
        unit="MiB/s"
        delta="−4%"
        trend="down"
      />
    </div>
    <CLineChart
      title="Throughput, MiB/s"
      :series="THROUGHPUT"
      :x-labels="HOURS"
      :height="220"
    />
    <CDataTable
      :columns="columns"
      :data="BUCKETS.slice(0, 5)"
      row-key="id"
      aria-label="Buckets"
    >
      <template #cell-status="{ row }">
        <CTag
          :color="STATUS_TAGS[row.status].color"
          dot
          >{{ STATUS_TAGS[row.status].label }}</CTag
        >
      </template>
    </CDataTable>
  </div>
</template>

<style scoped>
  .console-body {
    display: grid;
    gap: var(--space-6);
  }

  .console-body__stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--space-4);
  }
</style>
