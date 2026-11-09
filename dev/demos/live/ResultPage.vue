<script setup lang="ts">
  import { CButton, CResult } from '../../../src';
</script>

<template>
  <CResult
    size="lg"
    illustration="empty"
    title="No clusters yet"
    description="Add your first cluster to start replicating. You need its address, a region and an access key."
  >
    <template #actions>
      <CButton variant="primary">Add cluster</CButton>
      <CButton variant="ghost">Read the guide</CButton>
    </template>
  </CResult>
</template>
