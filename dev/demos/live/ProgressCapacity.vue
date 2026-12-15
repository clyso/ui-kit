<script setup lang="ts">
  import { CDataTable, CProgress, type TableColumn } from '../../../src';

  interface Bucket {
    name: string;
    owner: string;
    usedGb: number;
    quotaGb: number;
  }

  const buckets: Bucket[] = [
    { name: 'invoices', owner: 'Finance', usedGb: 19, quotaGb: 100 },
    { name: 'photos', owner: 'Marketing', usedGb: 412, quotaGb: 500 },
    { name: 'backups', owner: 'Operations', usedGb: 2000, quotaGb: 2000 },
  ];

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    { key: 'used', label: 'Quota used', width: '240px' },
  ];

  const share = (bucket: Bucket): number =>
    (bucket.usedGb / bucket.quotaGb) * 100;

  // The app decides when a quota is nearly full. The bar has no thresholds of
  // its own.
  function color(bucket: Bucket): 'neutral' | 'warning' | 'error' {
    const used = share(bucket);

    if (used >= 100) {
      return 'error';
    }

    return used >= 80 ? 'warning' : 'neutral';
  }

  // What a screen reader says after the percentage. These words replace the
  // default "Warning" and "Failed", which suit a job, not a quota.
  const QUOTA_WORDS = { warning: 'Nearly full', error: 'Full' };

  const size = (gb: number): string =>
    gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`;
</script>

<template>
  <CDataTable
    class="progress-capacity"
    :columns="columns"
    :data="buckets"
    row-key="name"
    aria-label="Bucket quotas"
  >
    <template #cell-used="{ row }">
      <CProgress
        :percentage="share(row)"
        :color="color(row)"
        :color-labels="QUOTA_WORDS"
        :label="`${size(row.usedGb)} of ${size(row.quotaGb)}`"
      />
    </template>
  </CDataTable>
</template>

<style scoped>
  .progress-capacity {
    width: 100%;
    max-width: 640px;
  }
</style>
