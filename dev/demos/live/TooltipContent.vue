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

    <!-- The value is bold. The rest is set apart only by its lighter weight, not by colour. -->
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
