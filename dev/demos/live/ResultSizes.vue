<script setup lang="ts">
  import { CButton, CResult, CText } from '../../../src';

  const SIZES = ['xs', 'sm', 'md', 'lg'] as const;
</script>

<template>
  <div class="result-sizes">
    <section
      v-for="size in SIZES"
      :key="size"
      class="result-sizes__cell"
    >
      <CText
        class="result-sizes__name"
        mono
        size="xs"
        tone="muted"
        >{{ size }}</CText
      >
      <CResult
        :size="size"
        color="error"
        title="Couldn’t load the buckets"
        description="Production did not answer within 30 s. This is probably temporary."
        meta="req-7b4e2f9a-3c1d"
      >
        <template #actions>
          <CButton
            variant="solid"
            icon="refresh"
            >Retry</CButton
          >
          <CButton variant="link">Open the status page</CButton>
        </template>
      </CResult>
    </section>
  </div>
</template>

<style scoped>
  .result-sizes {
    display: grid;
    gap: var(--space-4);
    width: 100%;
  }

  .result-sizes__cell {
    position: relative;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .result-sizes__name {
    position: absolute;
    top: var(--space-2);
    left: var(--space-3);
  }
</style>
