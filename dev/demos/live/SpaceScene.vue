<script setup lang="ts">
  import { CButton, CSpace, CTag } from '../../../src';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CSpace
    v-bind="$attrs"
    class="space-scene"
  >
    <CButton
      variant="solid"
      icon="add"
      >Add bucket</CButton
    >
    <CButton icon="upload">Import</CButton>
    <CButton
      variant="ghost"
      icon="refresh"
      label="Refresh"
    />
    <CTag
      color="success"
      dot
      >Synced</CTag
    >
  </CSpace>
</template>

<style scoped>
  /* The playground's whole width, so `justify` has room. */
  .space-scene {
    width: 100%;
  }
</style>
