<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CResult,
    CSplitter,
    CSplitterPanel,
    CText,
    CTree,
    type SplitterCollapseType,
  } from '../../../src';
  import { BUCKETS } from '../tree-data';

  const last = ref<string>();

  function onCollapse(
    index: number,
    type: SplitterCollapseType,
    sizes: number[],
  ): void {
    last.value = `bar ${index}, ${type}, [${sizes.join(', ')}]`;
  }
</script>

<template>
  <div class="splitter-collapsible">
    <div class="splitter-collapsible__frame">
      <CSplitter @collapse="onCollapse">
        <CSplitterPanel
          size="28%"
          :min="200"
          collapsible
        >
          <div class="splitter-collapsible__pane">
            <CTree
              :data="BUCKETS"
              aria-label="Buckets"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel
          :min="200"
          collapsible
        >
          <div class="splitter-collapsible__center">
            <CResult
              size="sm"
              icon="file"
              title="Select an object to see it here"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel
          size="25%"
          :min="160"
          collapsible
        >
          <div class="splitter-collapsible__center">
            <CResult
              size="xs"
              icon="info"
              title="Details"
            />
          </div>
        </CSplitterPanel>
      </CSplitter>
    </div>
    <CText
      tag="p"
      mono
      size="sm"
      >collapse = {{ last ?? '—' }}</CText
    >
  </div>
</template>

<style scoped>
  .splitter-collapsible {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .splitter-collapsible__frame {
    height: 320px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-collapsible__pane {
    padding: var(--space-2);
  }

  .splitter-collapsible__center {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
