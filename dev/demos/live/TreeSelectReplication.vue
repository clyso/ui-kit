<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CField,
    CSegmented,
    CTreeSelect,
    type TreeCheckStrategy,
    type Key,
  } from '../../../src';
  import { BUCKETS } from '../tree-data';

  // What to replicate to Stockholm: whole buckets or some of their prefixes.
  const picked = ref<Key[]>(['photos-frankfurt/thumbs/']);
  const strategy = ref<TreeCheckStrategy>('parent');
</script>

<template>
  <div class="tree-select-replication">
    <CSegmented
      v-model="strategy"
      aria-label="checkStrategy"
      size="sm"
      :options="[
        { value: 'parent', label: 'parent' },
        { value: 'child', label: 'child' },
        { value: 'all', label: 'all' },
      ]"
    />

    <CField
      label="Replicate to Stockholm"
      hint="Choosing a bucket or a prefix includes everything in it."
    >
      <CTreeSelect
        v-model="picked"
        :data="BUCKETS"
        :check-strategy="strategy"
        placeholder="Choose buckets or prefixes"
        multiple
        clearable
      />
    </CField>

    <code class="tree-select-replication__value">{{
      JSON.stringify(picked)
    }}</code>
  </div>
</template>

<style scoped>
  .tree-select-replication {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    align-items: flex-start;
    width: min(420px, 100%);
  }

  .tree-select-replication > :nth-child(2) {
    align-self: stretch;
  }

  .tree-select-replication__value {
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-2);
    overflow-wrap: anywhere;
  }
</style>
