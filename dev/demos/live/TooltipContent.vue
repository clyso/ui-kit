<script setup lang="ts">
  import { CButton, CKbd, CTooltip } from '../../../src';
</script>

<template>
  <div class="tooltip-content">
    <!-- A command with its shortcut. -->
    <CTooltip>
      <CButton
        variant="ghost"
        icon="search"
        label="Search"
      />
      <template #content> Search <CKbd keys="mod+k" /> </template>
    </CTooltip>

    <!-- A value in bold, the rest muted by weight alone. -->
    <CTooltip>
      <span class="tooltip-content__value">847 TiB</span>
      <template #content>
        <strong>931,322,574,966,784</strong> bytes, at 14:02 UTC
      </template>
    </CTooltip>
  </div>
</template>

<style scoped>
  .tooltip-content {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
    align-items: center;
  }

  .tooltip-content__value {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }
</style>
