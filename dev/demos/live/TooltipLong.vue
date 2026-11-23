<script setup lang="ts">
  import { CButton, CTooltip } from '../../../src';
</script>

<template>
  <CTooltip
    content="Replication to Stockholm is paused until the link to the second site is back. Writes keep going to Frankfurt and are copied when it returns."
  >
    <CButton size="sm">Why paused?</CButton>
  </CTooltip>
</template>
