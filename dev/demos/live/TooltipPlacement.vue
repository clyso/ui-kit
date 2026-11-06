<script setup lang="ts">
  import { CButton, CTooltip } from '../../../src';
</script>

<template>
  <div class="tooltip-placement">
    <CTooltip
      v-for="placement in ['top', 'bottom', 'left', 'right'] as const"
      :key="placement"
      :placement="placement"
      content="Frankfurt, 3 servers"
    >
      <CButton size="sm">{{ placement }}</CButton>
    </CTooltip>
  </div>
</template>

<style scoped>
  .tooltip-placement {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
</style>
