<script setup lang="ts">
  import { CButton, CResult, CText } from '../../../src';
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
    The bucket has gone over its quota of
    <CText
      tone="strong"
      strong
      >1,000 GB</CText
    >. Writes start again when
    <CText
      tone="strong"
      strong
      >Anna Berg</CText
    >
    raises the quota or old versions expire.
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
