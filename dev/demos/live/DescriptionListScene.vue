<script setup lang="ts">
  import { CDescriptionItem, CDescriptionList } from '../../../src';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CDescriptionList
    v-bind="$attrs"
    class="description-scene"
  >
    <CDescriptionItem label="Bucket">photos-frankfurt</CDescriptionItem>
    <CDescriptionItem label="Owner">Anna Berg</CDescriptionItem>
    <CDescriptionItem label="City">Frankfurt</CDescriptionItem>
    <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
    <CDescriptionItem
      label="Endpoint"
      type="id"
      >rgw.fra-1.clyso.cloud</CDescriptionItem
    >
    <CDescriptionItem label="Versioning">On</CDescriptionItem>
  </CDescriptionList>
</template>

<style scoped>
  /* The whole width, so `column` has room for every pair it asks. */
  .description-scene {
    width: 100%;
  }
</style>
