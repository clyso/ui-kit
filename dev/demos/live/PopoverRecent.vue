<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopover } from '../../../src';

  // The clusters opened lately, in a popover with no padding: the rows run
  // to its edges, as a select's list.
  const RECENT = ['Production', 'Staging', 'Analytics', 'Archive'];
  const cluster = ref('Production');
</script>

<template>
  <CPopover
    :width="240"
    placement="bottom-start"
    :show-arrow="false"
    flush
  >
    <CButton icon="cluster">{{ cluster }}</CButton>
    <template #content="{ close }">
      <ul class="popover-recent">
        <li
          v-for="name in RECENT"
          :key="name"
        >
          <button
            type="button"
            class="popover-recent__row"
            :aria-current="name === cluster ? 'true' : undefined"
            @click="
              cluster = name;
              close();
            "
          >
            {{ name }}
          </button>
        </li>
      </ul>
    </template>
  </CPopover>
</template>

<style scoped>
  .popover-recent {
    padding: var(--space-1) 0;
    margin: 0;
    list-style: none;
  }

  .popover-recent__row {
    box-sizing: border-box;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    font: inherit;
    font-size: var(--d-text-base);
    color: var(--fg-1);
    text-align: start;
    cursor: pointer;
    background: none;
    border: 0;
  }

  .popover-recent__row:hover,
  .popover-recent__row:focus-visible {
    background: var(--hover-overlay);
    outline: none;
  }

  .popover-recent__row[aria-current] {
    font-weight: 600;
  }
</style>
