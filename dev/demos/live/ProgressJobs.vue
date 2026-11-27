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
      color="warning"
    >
      <template #info>910 / 1,000 GB</template>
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
