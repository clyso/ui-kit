<script setup lang="ts">
  import { CButton, CStack, CText, CTitle } from '../../../src';
</script>

<template>
  <CStack
    gap="3"
    align="start"
    class="stack-align"
  >
    <CTitle :level="4">Delete bucket</CTitle>
    <CText tone="muted"
      >Deletes photos-frankfurt and its 1,204,331 objects. This cannot be
      undone.</CText
    >
    <CButton
      variant="outline"
      color="error"
      icon="trash"
      >Delete bucket</CButton
    >
  </CStack>
</template>

<style scoped>
  .stack-align {
    width: min(520px, 100%);
  }
</style>
