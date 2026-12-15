<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CText, CTree, type Key, type TreeNode } from '../../../src';
  import { BUCKETS } from '../tree-data';

  // What to replicate to Stockholm. Checking a folder selects everything
  // inside it.
  const checked = ref<Key[]>(['photos-frankfurt/thumbs/']);
  const expanded = ref<Key[]>(['photos-frankfurt']);

  // Counts every file inside the checked folders, including files in folders
  // that are not open.
  const nodes = new Map<Key, TreeNode>();
  const walk = (list: TreeNode[]) =>
    list.forEach((node) => {
      nodes.set(node.key, node);

      if (node.children) {
        walk(node.children);
      }
    });

  walk(BUCKETS);

  const files = computed(() => {
    const found = new Set<Key>();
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
      aria-label="What to replicate"
      :data="BUCKETS"
      :selectable="false"
      checkable
    />
    <CText
      class="tree-check__note"
      tag="p"
      tone="muted"
    >
      {{ files }} {{ files === 1 ? 'file' : 'files' }} to replicate
    </CText>
  </div>
</template>

<style scoped>
  .tree-check {
    width: 420px;
    max-width: 100%;
  }

  .tree-check .tree-check__note {
    margin: var(--space-2) 0 0;
  }
</style>
