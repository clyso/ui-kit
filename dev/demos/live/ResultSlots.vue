<script setup lang="ts">
  import { CButton, CResult } from '../../../src';
</script>

<template>
  <CResult
    class="result-slots"
    color="warning"
    :level="2"
  >
    <template #title>
      <CButton
        variant="link"
        color="primary"
        href="#photos-frankfurt"
        >photos-frankfurt</CButton
      >
      is read-only
    </template>
    The bucket passed its quota of <b>1,000 GB</b>; writes start again when
    <b>Anna Berg</b> raises it or old versions expire.
    <template #actions>
      <CButton variant="solid">Raise the quota</CButton>
      <CButton variant="link">See the lifecycle rules</CButton>
    </template>
  </CResult>
</template>

<style scoped>
  .result-slots {
    max-width: 560px;
  }
</style>
