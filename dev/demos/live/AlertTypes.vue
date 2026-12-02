<script setup lang="ts">
  import { CAlert, CText } from '../../../src';
</script>

<template>
  <div class="alert-stack">
    <CAlert
      color="neutral"
      title="Replication paused by Anna Becker"
    >
      It resumes when she turns it back on.
    </CAlert>

    <CAlert
      color="primary"
      title="Version 2.4 is out"
    >
      Replication now resumes where it stopped after a restart.
    </CAlert>

    <CAlert
      color="info"
      title="Read-only mode"
    >
      You are looking at a snapshot from 14:02. Live updates resume when you
      reconnect.
    </CAlert>

    <CAlert
      color="success"
      title="Migration complete"
    >
      <CText strong>Photos</CText> moved to Stockholm in 14 minutes: 412 GB, no
      errors.
    </CAlert>

    <CAlert
      color="warning"
      title="Disk space is running low"
    >
      <CText strong>Production</CText> is 86% full and will fill up in about 9
      days.
    </CAlert>

    <CAlert
      color="error"
      title="Upgrade failed on Staging"
    >
      Step 3 of 6 timed out after 10 minutes. The cluster runs the old version
      and nothing was lost.
    </CAlert>
  </div>
</template>

<style scoped>
  .alert-stack {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
