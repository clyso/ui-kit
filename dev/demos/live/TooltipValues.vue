<script setup lang="ts">
  import { CTooltip } from '../../../src';
</script>

<template>
  <p class="tooltip-values">
    Photos holds
    <CTooltip content="931,322,574,966,784 bytes">
      <b>847 TB</b>
    </CTooltip>
    and was last backed up
    <CTooltip content="Thursday, 5 November 2026, 14:02:18">
      <span>2 minutes ago</span>
    </CTooltip>
    by
    <CTooltip content="anna.becker@example.com">
      <span>Anna Becker</span></CTooltip
    >.
  </p>
</template>

<style scoped>
  .tooltip-values {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }
</style>
