<script setup lang="ts">
  import { CCard, CHelpTip, CStatCard } from '../../../src';
</script>

<template>
  <div class="help-tip-stat">
    <CStatCard
      value="12.4"
      unit="TiB"
    >
      <template #label>
        Raw used
        <CHelpTip
          aria-label="Help: raw used"
          content="The space used on the disks, with every replica counted. For example, three copies of 4 TiB take 12 TiB."
          placement="right"
        />
      </template>
    </CStatCard>

    <CCard variant="plain">
      <template #title>
        Replication
        <CHelpTip
          aria-label="Help: replication"
          content="A policy applies only to objects written after it is saved. Older objects keep the copies they already have."
        />
      </template>
      Production → Backup, every 15 min.
    </CCard>
  </div>
</template>

<style scoped>
  .help-tip-stat {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 280px));
    gap: var(--space-4);
    width: 100%;
  }
</style>
