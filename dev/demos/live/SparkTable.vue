<script setup lang="ts">
  import { CDataTable, CSparkline, type TableColumn } from '../../../src';

  interface Pool {
    name: string;
    throughput: string;
    trend: number[];
    type: 'success' | 'warning' | 'error' | 'neutral';
  }

  const pools: Pool[] = [
    {
      name: 'Photos (HDD)',
      throughput: '412 MiB/s',
      trend: [270, 300, 290, 330, 350, 340, 380, 370, 400, 412],
      type: 'success',
    },
    {
      name: 'Invoices (SSD)',
      throughput: '96 MiB/s',
      trend: [180, 170, 175, 150, 140, 120, 125, 110, 100, 96],
      type: 'warning',
    },
    {
      name: 'Backups (NVMe)',
      throughput: '1.2 GiB/s',
      trend: [1.1, 1.2, 1.2, 1.1, 1.2, 1.2, 1.3, 1.2, 1.2, 1.2],
      type: 'neutral',
    },
  ];

  const columns: TableColumn<Pool>[] = [
    { key: 'name', label: 'Pool' },
    { key: 'throughput', label: 'Throughput', type: 'number', align: 'right' },
    { key: 'trend', label: 'Last hour', width: '112px' },
  ];
</script>

<template>
  <CDataTable
    class="spark-table"
    :columns="columns"
    :data="pools"
    row-key="name"
    aria-label="Pools"
  >
    <template #cell-trend="{ row }">
      <CSparkline
        class="spark-table__spark"
        :data="row.trend"
        :color="row.type"
        :min="0"
      />
    </template>
  </CDataTable>
</template>

<style scoped>
  .spark-table {
    width: 100%;
    max-width: 560px;
  }

  .spark-table__spark {
    width: 80px;
  }
</style>
