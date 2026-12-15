<script setup lang="ts">
  import { CButton, CTooltip } from '../../../src';
  import type { PopoverPlacement } from '../../../src';

  // The twelve placements around the trigger. Each button sits on the side
  // where its tooltip opens.
  const TOP: PopoverPlacement[] = ['top-start', 'top', 'top-end'];
  const LEFT: PopoverPlacement[] = ['left-start', 'left', 'left-end'];
  const RIGHT: PopoverPlacement[] = ['right-start', 'right', 'right-end'];
  const BOTTOM: PopoverPlacement[] = ['bottom-start', 'bottom', 'bottom-end'];
</script>

<template>
  <div class="tooltip-placement">
    <div class="tooltip-placement__row tooltip-placement__row--top">
      <CTooltip
        v-for="placement in TOP"
        :key="placement"
        :placement="placement"
        content="Frankfurt, 3 servers"
      >
        <CButton size="sm">{{ placement }}</CButton>
      </CTooltip>
    </div>
    <div class="tooltip-placement__column tooltip-placement__column--left">
      <CTooltip
        v-for="placement in LEFT"
        :key="placement"
        :placement="placement"
        content="Frankfurt, 3 servers"
      >
        <CButton size="sm">{{ placement }}</CButton>
      </CTooltip>
    </div>
    <div class="tooltip-placement__column tooltip-placement__column--right">
      <CTooltip
        v-for="placement in RIGHT"
        :key="placement"
        :placement="placement"
        content="Frankfurt, 3 servers"
      >
        <CButton size="sm">{{ placement }}</CButton>
      </CTooltip>
    </div>
    <div class="tooltip-placement__row tooltip-placement__row--bottom">
      <CTooltip
        v-for="placement in BOTTOM"
        :key="placement"
        :placement="placement"
        content="Frankfurt, 3 servers"
      >
        <CButton size="sm">{{ placement }}</CButton>
      </CTooltip>
    </div>
  </div>
</template>

<style scoped>
  .tooltip-placement {
    display: grid;
    grid-template-areas:
      '. top .'
      'left . right'
      '. bottom .';
    grid-template-columns: auto auto auto;
    gap: var(--space-2);
    justify-content: start;
    padding: var(--space-6) var(--space-4);
  }

  .tooltip-placement__row {
    display: flex;
    gap: var(--space-2);
    justify-content: center;
  }

  .tooltip-placement__row--top {
    grid-area: top;
  }

  .tooltip-placement__row--bottom {
    grid-area: bottom;
  }

  .tooltip-placement__column {
    display: grid;
    gap: var(--space-2);
  }

  .tooltip-placement__column--left {
    grid-area: left;
  }

  .tooltip-placement__column--right {
    grid-area: right;
  }

  /* A phone has no room for the cross: the buttons wrap in a list. */
  @media (max-width: 600px) {
    .tooltip-placement {
      display: flex;
      flex-wrap: wrap;
      padding: 0;
    }

    .tooltip-placement__row,
    .tooltip-placement__column {
      display: contents;
    }
  }
</style>
