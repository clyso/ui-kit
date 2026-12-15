<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CCodeEditor,
    CResult,
    CSplitter,
    CSplitterPanel,
  } from '../../../src';

  const query = ref(`SELECT bucket, owner, size_gb
FROM buckets
WHERE cluster = 'frankfurt'
ORDER BY size_gb DESC
LIMIT 50;`);
</script>

<template>
  <div class="splitter-vertical">
    <CSplitter direction="vertical">
      <CSplitterPanel
        size="45%"
        :min="96"
      >
        <div class="splitter-vertical__pane">
          <CCodeEditor
            v-model="query"
            language="sql"
            :max-rows="100"
            aria-label="Query"
          />
        </div>
      </CSplitterPanel>
      <CSplitterPanel :min="96">
        <div class="splitter-vertical__center">
          <CResult
            size="sm"
            icon="database"
            title="Run the query to see its rows"
          />
        </div>
      </CSplitterPanel>
    </CSplitter>
  </div>
</template>

<style scoped>
  .splitter-vertical {
    width: 100%;
    height: 360px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-vertical__pane {
    padding: var(--space-2);
  }

  .splitter-vertical__center {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
