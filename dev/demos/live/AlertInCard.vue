<script setup lang="ts">
  import { CAlert, CButton, CCard } from '../../../src';
</script>

<template>
  <CCard
    class="alert-card"
    title="Usage by bucket"
    meta="last 7 days"
  >
    <CAlert
      type="error"
      title="The usage could not be read: the cluster did not answer in 30 s."
    >
      <template #actions>
        <CButton
          size="sm"
          icon="refresh"
          >Retry</CButton
        >
      </template>
    </CAlert>
  </CCard>
</template>

<style scoped>
  .alert-card {
    width: min(520px, 100%);
  }
</style>
