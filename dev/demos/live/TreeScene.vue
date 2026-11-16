<script setup lang="ts">
  import { computed, ref, useAttrs, watch } from 'vue';
  import { CTree, type TreeKey, type TreeNode } from '../../../src';
  import { BUCKETS } from '../tree-data';

  // The playground's props go to the tree; the scene keeps the selected
  // row so a click shows, and follows the panel's `selectedKey`.
  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();

  const props = computed(() => {
    const { selectedKey: _selected, text: _text, ...rest } = attrs;

    return rest;
  });

  const selected = ref<TreeKey | null>(
    (attrs.selectedKey as TreeKey | null | undefined) ?? null,
  );

  watch(
    () => attrs.selectedKey,
    (key) => {
      selected.value = (key as TreeKey | null | undefined) ?? null;
    },
  );

  const data = computed(
    () => (attrs.data as TreeNode[] | undefined) ?? BUCKETS,
  );
</script>

<template>
  <div class="tree-scene">
    <!-- `defaultExpandAll` counts when the tree is made: made again on change. -->
    <CTree
      :key="String(attrs.defaultExpandAll)"
      v-model:selected-key="selected"
      v-bind="props"
      :data="data"
    />
  </div>
</template>

<style scoped>
  /* A fixed width, as in a side panel: open or shut, the frame stays. */
  .tree-scene {
    box-sizing: border-box;
    width: 420px;
    max-width: 100%;
    padding: var(--space-2);
    background: var(--card-bg);
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }
</style>
