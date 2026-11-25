<script setup lang="ts">
  import { CButton, CResult, useToast } from '../../../src';

  const toast = useToast();

  function addCluster(): void {
    toast.info({
      title: 'Add a cluster',
      description: 'The form opens here: name, address, region and access key.',
    });
  }

  function readGuide(): void {
    toast.info({
      title: 'Opening the guide',
      description: 'Adding a cluster, in docs.clyso.com/replication.',
    });
  }
</script>

<template>
  <CResult
    size="lg"
    illustration="empty"
    title="No clusters yet"
    description="Add your first cluster to start replicating. You need its address, a region and an access key."
  >
    <template #actions>
      <CButton
        variant="primary"
        @click="addCluster"
        >Add cluster</CButton
      >
      <CButton
        variant="link"
        @click="readGuide"
        >Read the guide</CButton
      >
    </template>
  </CResult>
</template>
