**A reading: a quota, a disk.** The same bar shows how much of something is
used, in a table cell or a card. It is a value, not a job: never
`processing`. The bar has no thresholds: the app sets `color` from its own,
`warning` when nearly full, `error` when full, and leaves it `neutral` below.
`label` gives the numbers and is the bar's accessible name; the default `md`
fits a table row. A screen reader hears the label, the percentage and the
colour's word, by default a job's ("Done", "Warning", "Failed"); a quota
gives its own in `colorLabels`: "412 GB of 500 GB, 82%, Nearly full".

```vue
<script setup lang="ts">
  import { CDataTable, CProgress, type TableColumn } from '@clyso/ui-kit';

  interface Bucket {
    name: string;
    usedGb: number;
    quotaGb: number;
  }

  defineProps<{ buckets: Bucket[] }>();

  const columns: TableColumn<Bucket>[] = [
    { key: 'name', label: 'Bucket' },
    { key: 'used', label: 'Quota used' },
  ];

  const share = (bucket: Bucket): number =>
    (bucket.usedGb / bucket.quotaGb) * 100;

  // The app's own thresholds.
  function color(bucket: Bucket): 'neutral' | 'warning' | 'error' {
    const used = share(bucket);

    if (used >= 100) {
      return 'error';
    }

    return used >= 80 ? 'warning' : 'neutral';
  }

  const QUOTA_WORDS = { warning: 'Nearly full', error: 'Full' };
</script>

<template>
  <CDataTable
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
        :label="`${row.usedGb} GB of ${row.quotaGb} GB`"
      />
    </template>
  </CDataTable>
</template>
```

A `CGauge` is one reading on its own, as a ring; in a table row or a list,
use this bar.
