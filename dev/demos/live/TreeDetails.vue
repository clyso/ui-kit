<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CDescriptionItem,
    CDescriptionList,
    CTree,
    type TreeKey,
    type TreeNode,
  } from '../../../src';
  import { BUCKETS, BUCKET_OWNERS } from '../tree-data';

  const selected = ref<TreeKey | null>(
    'photos-frankfurt/2026/05/wedding-berg.tar',
  );
  const expanded = ref<TreeKey[]>([
    'photos-frankfurt',
    'photos-frankfurt/2026/',
    'photos-frankfurt/2026/05/',
  ]);

  // The node picked last: `@select` hands it over whole.
  const find = (nodes: TreeNode[], key: TreeKey | null): TreeNode | null => {
    for (const node of nodes) {
      if (node.key === key) {
        return node;
      }

      const inside = node.children && find(node.children, key);

      if (inside) {
        return inside;
      }
    }

    return null;
  };

  const picked = ref<TreeNode | null>(find(BUCKETS, selected.value));

  function onSelect(node: TreeNode) {
    picked.value = node;
  }

  const details = computed(() => {
    const node = picked.value;

    if (!node) {
      return null;
    }

    const path = String(node.key);
    const bucket = path.split('/')[0];
    const kind = !path.includes('/')
      ? 'Bucket'
      : node.children
        ? 'Prefix'
        : 'Object';

    return {
      kind,
      path: `s3://${path}`,
      size: node.suffix,
      items: node.children?.length,
      ...BUCKET_OWNERS[bucket],
    };
  });
</script>

<template>
  <div class="tree-details">
    <div class="tree-details__tree">
      <CTree
        v-model:selected-key="selected"
        v-model:expanded-keys="expanded"
        aria-label="Buckets"
        :data="BUCKETS"
        @select="onSelect"
      />
    </div>

    <CDescriptionList
      v-if="details && picked"
      class="tree-details__pane"
      :title="picked.label"
      size="sm"
    >
      <CDescriptionItem label="Type">{{ details.kind }}</CDescriptionItem>
      <CDescriptionItem
        label="Path"
        type="id"
        >{{ details.path }}</CDescriptionItem
      >
      <CDescriptionItem :label="details.kind === 'Bucket' ? 'Objects' : 'Size'">
        {{ details.size }}
      </CDescriptionItem>
      <CDescriptionItem
        v-if="details.items !== undefined"
        label="Entries"
        >{{ details.items }}</CDescriptionItem
      >
      <CDescriptionItem label="Owner">{{ details.owner }}</CDescriptionItem>
      <CDescriptionItem label="Cluster">{{ details.cluster }}</CDescriptionItem>
    </CDescriptionList>
  </div>
</template>

<style scoped>
  /* Side by side while there is room for both, the details under the tree
     on a phone. */
  .tree-details {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    align-items: start;
    width: 100%;
  }

  .tree-details__tree {
    flex: 1 1 300px;
    max-width: 420px;
  }

  .tree-details__pane {
    flex: 1 1 280px;
    min-width: 0;
  }
</style>
