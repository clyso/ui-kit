<script setup lang="ts">
  import { CButton, CTooltip } from '../../../src';
</script>

<template>
  <div class="tooltip-delay">
    <CTooltip
      :show-delay="0"
      content="Shown at once"
    >
      <CButton size="sm">0 ms</CButton>
    </CTooltip>
    <CTooltip content="Shown after 400 ms, the default">
      <CButton size="sm">400 ms</CButton>
    </CTooltip>
    <CTooltip
      :show-delay="1000"
      content="Shown after a second"
    >
      <CButton size="sm">1000 ms</CButton>
    </CTooltip>
  </div>
</template>

<style scoped>
  .tooltip-delay {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
</style>
