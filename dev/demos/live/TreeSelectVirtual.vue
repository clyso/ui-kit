<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CTreeSelect, type Key } from '../../../src';
  import { LARGE_CRUSH } from '../tree-select-data';

  const osds = ref<Key[]>(['osd.98', 'osd.4210']);
</script>

<template>
  <CField
    class="tree-select-virtual"
    label="OSDs to reweight"
  >
    <CTreeSelect
      v-model="osds"
      :data="LARGE_CRUSH"
      placeholder="Choose OSDs"
      check-strategy="child"
      :max-tag-count="3"
      multiple
      filterable
      clearable
      default-expand-all
      virtual-scroll
    />
  </CField>
</template>

<style scoped>
  .tree-select-virtual {
    width: min(360px, 100%);
  }
</style>
