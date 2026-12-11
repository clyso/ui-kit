<script setup lang="ts">
  import {
    CAlert,
    CCard,
    CDescriptionItem,
    CDescriptionList,
    CStack,
    CText,
  } from '../../../src';
</script>

<template>
  <CStack class="stack-panel">
    <CAlert
      color="warning"
      title="Quota nearly full"
      >photos-frankfurt uses 1.84 TB of its 2 TB. Uploads stop when it is
      full.</CAlert
    >
    <CDescriptionList title="Overview">
      <CDescriptionItem label="Owner">Anna Berg</CDescriptionItem>
      <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
      <CDescriptionItem
        label="Endpoint"
        type="id"
        >rgw.fra-1.clyso.cloud</CDescriptionItem
      >
    </CDescriptionList>
    <CCard
      title="Lifecycle"
      meta="2 rules"
    >
      <CText>Objects under logs/ expire after 30 days.</CText>
    </CCard>
  </CStack>
</template>

<style scoped>
  .stack-panel {
    width: min(520px, 100%);
  }
</style>
