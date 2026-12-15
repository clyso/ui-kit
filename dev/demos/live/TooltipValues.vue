<script setup lang="ts">
  import { CText, CTime, CTooltip } from '../../../src';

  // Use CTime for a relative time. It already has a tooltip with the exact
  // time.
  const backedUp = Date.now() - 2 * 60_000;
</script>

<template>
  <CText
    tag="p"
    tone="strong"
  >
    Photos holds
    <CTooltip content="931,322,574,966,784 bytes">
      <CText strong>847 TiB</CText>
    </CTooltip>
    and was last backed up
    <CTime :value="backedUp" />
    by
    <CTooltip content="anna.becker@example.com">
      <span>Anna Becker</span></CTooltip
    >.
  </CText>
</template>
