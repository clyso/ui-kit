<script setup lang="ts">
  import { CButton, CCopyButton, CResult } from '../../../src';
</script>

<template>
  <div class="result-section">
    <CResult
      type="error"
      title="Couldn’t load the buckets"
      description="Production returned a 503 after 30 s. It is likely temporary; if it keeps happening, send the request ID to support."
      meta="req-7b4e2f9a-3c1d"
    >
      <template #actions>
        <CButton variant="primary">Retry</CButton>
        <CCopyButton
          value="req-7b4e2f9a-3c1d"
          label="Copy request ID"
          variant="ghost"
          size="md"
        />
      </template>
    </CResult>

    <CResult
      type="success"
      title="Replication is in sync"
      description="All 42 buckets match Production. The next check runs in 5 minutes."
    />
  </div>
</template>

<style scoped>
  .result-section {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
    gap: var(--space-4);
    width: 100%;
  }
</style>
