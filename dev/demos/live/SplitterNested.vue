<script setup lang="ts">
  import { CResult, CSplitter, CSplitterPanel } from '../../../src';
</script>

<template>
  <div class="splitter-nested">
    <CSplitter>
      <CSplitterPanel size="30%">
        <div class="splitter-nested__pane">
          <CResult
            size="xs"
            icon="folder"
            title="Files"
          />
        </div>
      </CSplitterPanel>
      <CSplitterPanel>
        <CSplitter direction="vertical">
          <CSplitterPanel>
            <div class="splitter-nested__pane">
              <CResult
                size="xs"
                icon="eye"
                title="Preview"
              />
            </div>
          </CSplitterPanel>
          <CSplitterPanel size="35%">
            <div class="splitter-nested__pane">
              <CResult
                size="xs"
                icon="logs"
                title="Console"
              />
            </div>
          </CSplitterPanel>
        </CSplitter>
      </CSplitterPanel>
    </CSplitter>
  </div>
</template>

<style scoped>
  .splitter-nested {
    width: 100%;
    height: 320px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-nested__pane {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
