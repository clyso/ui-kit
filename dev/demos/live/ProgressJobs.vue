<script setup lang="ts">
  import { CProgress } from '../../../src';
</script>

<template>
  <div class="progress-jobs">
    <CProgress
      label="Migrating Production → Backup"
      :percentage="48"
      processing
    >
      <template #info>412 / 847 GiB · 48%</template>
      <template #note>~ 8 min remaining · 412 MiB/s</template>
    </CProgress>

    <CProgress label="Discovering buckets…">
      <template #info>237 found</template>
    </CProgress>

    <CProgress
      label="Quota of Videos"
      :percentage="91"
      type="warning"
    >
      <template #info>910 / 1,000 GB</template>
    </CProgress>

    <CProgress
      label="Burn-in on 4 servers"
      :percentage="37"
      type="error"
    >
      <template #info>Stopped at 37%: a drive failed</template>
    </CProgress>

    <CProgress
      label="Scrub of Frankfurt"
      :percentage="100"
      type="success"
      size="lg"
    >
      <template #info>Done in 2 h 14 min</template>
    </CProgress>
  </div>
</template>

<style scoped>
  .progress-jobs {
    display: grid;
    gap: var(--space-6);
    width: 100%;
    max-width: 560px;
  }
</style>
