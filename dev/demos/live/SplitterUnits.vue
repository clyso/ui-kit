<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CResult,
    CSegmented,
    CSplitter,
    CSplitterPanel,
    type SplitterSize,
  } from '../../../src';

  const width = ref<'100%' | '70%'>('100%');
  const sizes = ref<(SplitterSize | undefined)[]>([200, undefined, '30%']);
</script>

<template>
  <div class="splitter-units">
    <CSegmented
      v-model="width"
      size="sm"
      aria-label="Frame width"
      :options="[
        { value: '100%', label: 'Wide' },
        { value: '70%', label: 'Narrow' },
      ]"
    />
    <div
      class="splitter-units__frame"
      :style="{ width }"
    >
      <CSplitter>
        <CSplitterPanel v-model:size="sizes[0]">
          <div class="splitter-units__pane">
            <CResult
              size="xs"
              icon="pin"
              :title="`${sizes[0]} px`"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel v-model:size="sizes[1]">
          <div class="splitter-units__pane">
            <CResult
              size="xs"
              icon="maximize"
              :title="String(sizes[1] ?? 'The rest')"
            />
          </div>
        </CSplitterPanel>
        <CSplitterPanel v-model:size="sizes[2]">
          <div class="splitter-units__pane">
            <CResult
              size="xs"
              icon="columns"
              :title="String(sizes[2])"
            />
          </div>
        </CSplitterPanel>
      </CSplitter>
    </div>
  </div>
</template>

<style scoped>
  .splitter-units {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  .splitter-units__frame {
    box-sizing: border-box;
    height: 200px;
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .splitter-units__pane {
    display: grid;
    place-items: center;
    height: 100%;
  }
</style>
