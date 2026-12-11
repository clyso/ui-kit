<script setup lang="ts">
  import { CButton, CSpace } from '../../../src';
</script>

<template>
  <CSpace>
    <CButton
      variant="solid"
      icon="add"
      >Add bucket</CButton
    >
    <CButton icon="upload">Import</CButton>
    <CButton icon="export">Export</CButton>
    <CButton
      variant="ghost"
      icon="refresh"
      label="Refresh"
    />
  </CSpace>
</template>
