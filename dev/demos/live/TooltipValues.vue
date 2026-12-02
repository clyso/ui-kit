<script setup lang="ts">
  import { CText, CTime, CTooltip } from '../../../src';

  // A relative time is CTime: its tooltip with the exact time is built in.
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
