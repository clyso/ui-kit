<script setup lang="ts">
  import { CCard, CLedgerEntry, CTag } from '../../../src';
  import { LEDGER } from '../patterns-data';
</script>

<template>
  <CCard class="ledger-tombstone">
    <template #title>
      mcb-archive-2024-q3
      <CTag type="error">Deleted</CTag>
    </template>
    <p class="ledger-tombstone__lead">
      Kept as a tombstone for 90 days. Who deleted it, and why:
    </p>
    <CLedgerEntry
      :record="LEDGER[0]"
      :level="4"
    />
  </CCard>
</template>

<style scoped>
  .ledger-tombstone {
    width: 100%;
  }

  .ledger-tombstone__lead {
    margin: 0 0 var(--space-3);
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
