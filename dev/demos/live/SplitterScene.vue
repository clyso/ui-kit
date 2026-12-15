<script setup lang="ts">
  import { CResult, CSplitter, CSplitterPanel } from '../../../src';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <div class="splitter-scene">
    <CSplitter v-bind="$attrs">
      <CSplitterPanel
        size="30%"
        :min="120"
        collapsible
      >
        <div class="splitter-scene__pane">
          <CResult
            size="xs"
            icon="buckets"
            title="Buckets"
          />
        </div>
      </CSplitterPanel>
      <CSplitterPanel
        :min="120"
        collapsible
      >
        <div class="splitter-scene__pane">
          <CResult
            size="xs"
            icon="file"
            title="Objects"
          />
        </div>
      </CSplitterPanel>
      <CSplitterPanel
        size="25%"
        :min="120"
        collapsible
      >
        <div class="splitter-scene__pane">
          <CResult
            size="xs"
            icon="info"
            title="Details"
          />
        </div>
      </CSplitterPanel>
    </CSplitter>
  </div>
</template>

<style scoped>
  /* The splitter fills the box it is given: here 720 × 280 px. */
  .splitter-scene {
    box-sizing: border-box;
    width: 720px;
    max-width: 100%;
    height: 280px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-scene__pane {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
