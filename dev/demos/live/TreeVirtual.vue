<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CText, CTree, type Key, type TreeNode } from '../../../src';
  import { LARGE_CRUSH } from '../tree-select-data';

  // OSDs to take out for maintenance. Checking a host selects all of its
  // OSDs.
  const checked = ref<Key[]>(['ceph-fra-002']);

  const nodes = new Map<Key, TreeNode>();
  const walk = (list: TreeNode[]) =>
    list.forEach((node) => {
      nodes.set(node.key, node);

      if (node.children) {
        walk(node.children);
      }
    });

  walk(LARGE_CRUSH);

  // Counts the OSDs inside the checked items, whether they are on screen or
  // not. An OSD that is already out (disabled) is not counted.
  const osds = computed(() => {
    const found = new Set<Key>();
    const take = (node: TreeNode) =>
      node.children
        ? node.children.forEach(take)
        : !node.disabled && found.add(node.key);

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
  <div class="tree-virtual">
    <CTree
      v-model:checked-keys="checked"
      aria-label="CRUSH map"
      :data="LARGE_CRUSH"
      :selectable="false"
      checkable
      default-expand-all
      virtual-scroll
      style="max-height: 420px"
    />
    <CText
      tag="p"
      tone="muted"
    >
      {{ osds.toLocaleString('en') }} of 9,800 OSDs to take out
    </CText>
  </div>
</template>

<style scoped>
  .tree-virtual {
    display: grid;
    gap: var(--space-2);
    width: min(420px, 100%);
  }

  .tree-virtual > p {
    margin: 0;
  }
</style>
