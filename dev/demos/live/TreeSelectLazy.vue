<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CTreeSelect, type Key, type TreeNode } from '../../../src';

  // Prefixes are listed only when a folder opens, the way an S3 listing
  // works.
  const buckets: TreeNode[] = [
    { key: 'media-frankfurt/', label: 'media-frankfurt', isLeaf: false },
    { key: 'logs-stockholm/', label: 'logs-stockholm', isLeaf: false },
  ];

  const prefix = ref<Key | null>(null);

  function list(node: TreeNode): Promise<TreeNode[]> {
    const key = String(node.key);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(
          key.split('/').length > 3
            ? []
            : ['2026/', 'archive/', 'incoming/'].map((name) => ({
                key: `${key}${name}`,
                label: name,
                isLeaf: false,
              })),
        );
      }, 600);
    });
  }
</script>

<template>
  <CField
    class="tree-select-lazy"
    label="Lifecycle rule applies to"
    hint="Opening a bucket loads its prefixes. The filter searches only what is already loaded."
  >
    <CTreeSelect
      v-model="prefix"
      :data="buckets"
      :on-load="list"
      placeholder="Choose a prefix"
      filterable
      clearable
    />
  </CField>
</template>

<style scoped>
  .tree-select-lazy {
    width: min(380px, 100%);
  }
</style>
