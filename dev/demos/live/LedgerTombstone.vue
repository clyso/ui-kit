<script setup lang="ts">
  import { CCard, CLedgerEntry, CTag, CText } from '../../../src';
  import { LEDGER } from '../patterns-data';
</script>

<template>
  <CCard class="ledger-tombstone">
    <template #title>
      mcb-archive-2024-q3
      <CTag color="error">Deleted</CTag>
    </template>
    <CText
      class="ledger-tombstone__lead"
      tag="p"
    >
      The bucket is deleted, but a record of it (a tombstone) is kept for 90
      days. Here is who deleted it, and why:
    </CText>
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

  .ledger-tombstone .ledger-tombstone__lead {
    margin-bottom: var(--space-3);
  }
</style>
