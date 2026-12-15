<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CResult,
    CSplitter,
    CSplitterPanel,
    CText,
    CTree,
    type SplitterSize,
  } from '../../../src';
  import { BUCKETS } from '../tree-data';

  // Bound, the size survives a reload once the app saves it.
  const size = ref<SplitterSize>('35%');
  const saved = ref<number[]>();
</script>

<template>
  <div class="splitter-horizontal">
    <div class="splitter-horizontal__frame">
      <CSplitter @resize-end="(_, sizes) => (saved = sizes)">
        <CSplitterPanel v-model:size="size">
          <div class="splitter-horizontal__pane">
            <CTree
              :data="BUCKETS"
              aria-label="Buckets"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel>
          <div class="splitter-horizontal__center">
            <CResult
              size="sm"
              icon="file"
              title="Select an object to see it here"
            />
          </div>
        </CSplitterPanel>
      </CSplitter>
    </div>
    <CText
      tag="p"
      mono
      size="sm"
      >v-model:size = {{ size }} · resize-end = {{ saved ?? '—' }}</CText
    >
  </div>
</template>

<style scoped>
  .splitter-horizontal {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .splitter-horizontal__frame {
    height: 320px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-horizontal__pane {
    padding: var(--space-2);
  }

  .splitter-horizontal__center {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
