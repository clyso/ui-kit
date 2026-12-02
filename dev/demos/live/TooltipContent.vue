<script setup lang="ts">
  import { CButton, CKbd, CText, CTooltip } from '../../../src';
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
      <CText
        tone="strong"
        mono
      >
        847 TiB
      </CText>
      <template #content>
        <CText
          size="sm"
          strong
          >931,322,574,966,784</CText
        >
        bytes, at 14:02 UTC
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
</style>
