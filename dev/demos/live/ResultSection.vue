<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCopyButton, CResult, useToast } from '../../../src';

  const toast = useToast();
  const retrying = ref(false);

  function retry(): void {
    retrying.value = true;
    setTimeout(() => {
      retrying.value = false;
      toast.error({
        title: 'Still no answer from Production',
        description: 'It returned a 503 error again. Try again in a minute.',
      });
    }, 1200);
  }
</script>

<template>
  <div class="result-section">
    <CResult
      color="error"
      title="Couldn’t load the buckets"
      description="Production returned a 503 after 30 s. This is probably temporary. If it keeps happening, send the request ID to support."
      meta="req-7b4e2f9a-3c1d"
    >
      <template #actions>
        <CButton
          variant="solid"
          :loading="retrying"
          @click="retry"
          >Retry</CButton
        >
        <CCopyButton
          value="req-7b4e2f9a-3c1d"
          label="Copy request ID"
          variant="ghost"
          size="md"
        />
      </template>
    </CResult>

    <CResult
      color="success"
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
