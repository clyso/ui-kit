<script setup lang="ts">
  import { CLedgerMention } from '../../../src';
</script>

<template>
  <div class="ledger-prose">
    <p>
      <span class="ledger-prose__ts">[2026-11-19 14:22]</span> Bucket
      <code>mcb-archive-2024-q3</code> was deleted by
      <CLedgerMention
        name="Camila Ortega"
        href="/CLedger"
      />
      following the Q1 archive runbook. The change was reconciled by
      <CLedgerMention
        name="flux-cd"
        initials="FX"
        bot
        href="/CLedger"
      />
      at 13:00 UTC under PR #4421.
    </p>
    <p>
      <span class="ledger-prose__ts">[2026-11-19 13:48]</span> The async
      interval on the eu-central → eu-west pair went from 60s to 15s, by
      <CLedgerMention
        name="Camila Ortega"
        href="/CLedger"
      />, for the Black Friday peak.
    </p>
  </div>
</template>

<style scoped>
  .ledger-prose {
    display: grid;
    gap: var(--space-3);
    max-width: 70ch;
    font-size: var(--fs-sm);
    line-height: 1.7;
    color: var(--fg-1);
  }

  .ledger-prose p {
    margin: 0;
  }

  .ledger-prose code {
    padding: 1px 5px;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }

  .ledger-prose__ts {
    margin-inline-end: var(--space-1);
    font-size: var(--fs-tiny);
    color: var(--fg-3);
  }
</style>
