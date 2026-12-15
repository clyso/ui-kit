<script setup lang="ts">
  import { CButton, CPopover, type PopoverPlacement } from '../../../src';

  // The buttons are laid out around a box, each on the side where its popover
  // opens.
  const rows: (PopoverPlacement | null)[][] = [
    [null, 'top-start', 'top', 'top-end', null],
    ['left-start', null, null, null, 'right-start'],
    ['left', null, null, null, 'right'],
    ['left-end', null, null, null, 'right-end'],
    [null, 'bottom-start', 'bottom', 'bottom-end', null],
  ];
</script>

<template>
  <div class="popover-placements">
    <template
      v-for="(row, r) in rows"
      :key="r"
    >
      <template
        v-for="(placement, c) in row"
        :key="`${r}-${c}`"
      >
        <CPopover
          v-if="placement"
          :placement="placement"
          trigger="hover"
        >
          <CButton size="sm">{{ placement }}</CButton>
          <template #content>Opens {{ placement }}.</template>
        </CPopover>
        <span v-else></span>
      </template>
    </template>
  </div>
</template>

<style scoped>
  .popover-placements {
    display: grid;
    grid-template-columns: repeat(5, max-content);
    gap: var(--space-2);
    justify-content: start;
  }

  /* On a phone the twelve wrap as a list: the box round them does not fit. */
  @media (max-width: 600px) {
    .popover-placements {
      display: flex;
      flex-wrap: wrap;
    }

    .popover-placements > span:empty {
      display: none;
    }
  }
</style>
