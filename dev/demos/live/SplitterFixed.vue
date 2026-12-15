<script setup lang="ts">
  import {
    CButton,
    CResult,
    CSplitter,
    CSplitterPanel,
    CStack,
  } from '../../../src';
</script>

<template>
  <div class="splitter-fixed">
    <CSplitter>
      <CSplitterPanel
        :size="56"
        :resizable="false"
      >
        <CStack
          class="splitter-fixed__rail"
          gap="1"
          align="center"
        >
          <CButton
            variant="ghost"
            icon="folder"
            label="Files"
          />
          <CButton
            variant="ghost"
            icon="search"
            label="Search"
          />
          <CButton
            variant="ghost"
            icon="settings"
            label="Settings"
          />
        </CStack>
      </CSplitterPanel>
      <CSplitterPanel size="30%">
        <div class="splitter-fixed__pane">
          <CResult
            size="xs"
            icon="folder"
            title="Files"
          />
        </div>
      </CSplitterPanel>
      <CSplitterPanel>
        <div class="splitter-fixed__pane">
          <CResult
            size="xs"
            icon="file"
            title="Editor"
          />
        </div>
      </CSplitterPanel>
    </CSplitter>
  </div>
</template>

<style scoped>
  .splitter-fixed {
    width: 100%;
    height: 240px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-fixed__rail {
    padding-block: var(--space-2);
  }

  .splitter-fixed__pane {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
