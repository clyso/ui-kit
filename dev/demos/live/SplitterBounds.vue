<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CResult,
    CSplitter,
    CSplitterPanel,
    CText,
    type SplitterSize,
  } from '../../../src';

  const size = ref<SplitterSize>(240);
</script>

<template>
  <div class="splitter-bounds">
    <div class="splitter-bounds__frame">
      <CSplitter>
        <CSplitterPanel
          v-model:size="size"
          :min="180"
          max="50%"
        >
          <div class="splitter-bounds__pane">
            <CResult
              size="xs"
              icon="columns"
              title="180 px to 50%"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel min="30%">
          <div class="splitter-bounds__pane">
            <CResult
              size="xs"
              icon="columns"
              title="At least 30%"
            />
          </div>
        </CSplitterPanel>
      </CSplitter>
    </div>
    <CText
      tag="p"
      mono
      size="sm"
      >v-model:size = {{ size }}</CText
    >
  </div>
</template>

<style scoped>
  .splitter-bounds {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .splitter-bounds__frame {
    height: 200px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-bounds__pane {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
