<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CConfigProvider,
    CField,
    CTreeSelect,
    type TreeKey,
  } from '../../../src';
  import { BUCKETS } from '../tree-data';

  const bucket = ref<TreeKey | null>('backups-stockholm/postgres/');
</script>

<template>
  <!-- Only this panel is dark: the tree opens inside it and takes its theme. -->
  <CConfigProvider
    class="tree-select-scoped"
    theme="dark"
    target="self"
  >
    <CField label="Restore from">
      <CTreeSelect
        v-model="bucket"
        :data="BUCKETS"
        placeholder="Choose a prefix"
        filterable
      />
    </CField>
  </CConfigProvider>
</template>

<style scoped>
  .tree-select-scoped {
    box-sizing: border-box;
    width: min(380px, 100%);
    padding: var(--space-4);
    border-radius: var(--radius-md);
  }
</style>
