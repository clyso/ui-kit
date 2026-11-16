<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CTree, type TreeKey, type TreeNode } from '../../../src';
  import { BUCKETS } from '../tree-data';

  // What to replicate to Stockholm: checking a folder takes all it holds.
  const checked = ref<TreeKey[]>(['photos-frankfurt/thumbs/']);
  const expanded = ref<TreeKey[]>(['photos-frankfurt']);

  // The files a checked folder takes: listed or not, all it holds.
  const nodes = new Map<TreeKey, TreeNode>();
  const walk = (list: TreeNode[]) =>
    list.forEach((node) => {
      nodes.set(node.key, node);

      if (node.children) {
        walk(node.children);
      }
    });

  walk(BUCKETS);

  const files = computed(() => {
    const found = new Set<TreeKey>();
    const take = (node: TreeNode) =>
      node.children ? node.children.forEach(take) : found.add(node.key);

    checked.value.forEach((key) => {
      const node = nodes.get(key);

      if (node) {
        take(node);
      }
    });

    return found.size;
  });
</script>

<template>
  <div class="tree-check">
    <CTree
      v-model:checked-keys="checked"
      v-model:expanded-keys="expanded"
      label="What to replicate"
      :data="BUCKETS"
      :selectable="false"
      checkable
    />
    <p class="tree-check__note">
      {{ files }} {{ files === 1 ? 'file' : 'files' }} to replicate
    </p>
  </div>
</template>

<style scoped>
  .tree-check {
    width: 420px;
    max-width: 100%;
  }

  .tree-check__note {
    margin: var(--space-2) 0 0;
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
