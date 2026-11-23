<script setup lang="ts">
  import { CTime, CTooltip } from '../../../src';

  // A relative time is CTime: its tooltip with the exact time is built in.
  const backedUp = Date.now() - 2 * 60_000;
</script>

<template>
  <p class="tooltip-values">
    Photos holds
    <CTooltip content="931,322,574,966,784 bytes">
      <b>847 TiB</b>
    </CTooltip>
    and was last backed up
    <CTime :value="backedUp" />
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
