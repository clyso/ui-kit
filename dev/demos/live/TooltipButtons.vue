<script setup lang="ts">
  import { CButton, CTooltip } from '../../../src';
</script>

<template>
  <div class="tooltip-buttons">
    <div class="tooltip-buttons__row">
      <CTooltip content="Copy link">
        <CButton
          variant="ghost"
          icon="copy"
          label="Copy link"
        />
      </CTooltip>
      <CTooltip content="Rename">
        <CButton
          variant="ghost"
          icon="edit"
          label="Rename"
        />
      </CTooltip>
      <CTooltip content="Download">
        <CButton
          variant="ghost"
          icon="export"
          label="Download"
        />
      </CTooltip>
    </div>

    <CTooltip content="Empty the bucket first: it still holds 1,204 files.">
      <span>
        <CButton
          variant="outline"
          color="error"
          disabled
          >Delete bucket</CButton
        >
      </span>
    </CTooltip>
  </div>
</template>

<style scoped>
  .tooltip-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    align-items: center;
  }

  .tooltip-buttons__row {
    display: flex;
    gap: var(--space-1);
  }
</style>
