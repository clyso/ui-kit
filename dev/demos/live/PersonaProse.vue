<script setup lang="ts">
  import { CPersona } from '../../../src';
</script>

<template>
  <div class="persona-prose">
    <p>
      <span class="persona-prose__ts">[2026-11-19 14:22]</span> Bucket
      <code>mcb-archive-2024-q3</code> was deleted by
      <CPersona
        name="Camila Ortega"
        href="/CLedger"
      />
      following the Q1 archive runbook. The change was reconciled by
      <CPersona
        name="flux-cd"
        initials="FX"
        bot
        href="/CLedger"
      />
      at 13:00 UTC under PR #4421.
    </p>
    <p>
      <span class="persona-prose__ts">[2026-11-19 13:48]</span> The async
      interval on the eu-central → eu-west pair went from 60s to 15s, by
      <CPersona
        name="Camila Ortega"
        href="/CLedger"
      />, for the Black Friday peak.
    </p>
  </div>
</template>

<style scoped>
  .persona-prose {
    display: grid;
    gap: var(--space-3);
    max-width: 70ch;
    font-size: var(--fs-sm);
    line-height: 1.7;
    color: var(--fg-1);
  }

  .persona-prose p {
    margin: 0;
  }

  .persona-prose code {
    padding: 1px 5px;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }

  .persona-prose__ts {
    margin-inline-end: var(--space-1);
    font-size: var(--fs-tiny);
    color: var(--fg-3);
  }
</style>
