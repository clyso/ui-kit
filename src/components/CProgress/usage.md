**A reading: a quota, a disk.** The same bar can show how much of something
is used, in a table cell or a card. This is a value, not a job, so never set
`processing`. The bar has no thresholds of its own: the app sets `color` from
its own thresholds, `warning` when nearly full and `error` when full, and
leaves it `neutral` below that. `label` gives the numbers and is the bar's
accessible name; the default size `md` fits a table row. A screen reader
hears the label, the percentage and a word for the colour. By default these
are a job's words from the locale ("Done", "Warning", "Failed" in English);
for a quota, give your own words in `colorLabels`: "412 GB of 500 GB, 82%,
Nearly full".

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

To show one reading on its own, as a ring, use a `CGauge`. In a table row or
a list, use this bar.
