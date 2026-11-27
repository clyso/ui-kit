<script setup lang="ts">
  import { ref } from 'vue';
  import { CAlert, CButton, CCard, CLoading } from '../../../src';

  const state = ref<'failed' | 'reading' | 'read'>('failed');

  function retry(): void {
    state.value = 'reading';
    setTimeout(() => (state.value = 'read'), 1200);
  }
</script>

<template>
  <CCard
    class="alert-card"
    title="Usage by bucket"
    meta="last 7 days"
  >
    <CLoading
      :loading="state === 'reading'"
      label="Reading the usage"
    >
      <CAlert
        v-if="state === 'read'"
        color="success"
        title="Usage read: 42 buckets, 18.4 TB in the last 7 days."
      />
      <CAlert
        v-else
        color="error"
        title="The usage could not be read: the cluster did not answer in 30 s."
      >
        <template #actions>
          <CButton
            size="sm"
            variant="tertiary"
            icon="refresh"
            @click="retry"
            >Retry</CButton
          >
        </template>
      </CAlert>
    </CLoading>
  </CCard>
</template>

<style scoped>
  .alert-card {
    width: min(520px, 100%);
  }
</style>
