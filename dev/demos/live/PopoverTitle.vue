<script setup lang="ts">
  import { CButton, CPopover, CTag, CText, useToast } from '../../../src';

  const toast = useToast();

  function pause(close: () => void): void {
    toast.info('Replication to Stockholm paused');
    close();
  }
</script>

<template>
  <CPopover
    title="Replication to Stockholm"
    :width="300"
  >
    <CButton icon="git-branch">Replication</CButton>
    <template #content>
      <CText
        class="popover-title__line"
        tag="p"
      >
        <CTag
          color="success"
          dot
          >In sync</CTag
        >
        12 buckets, last change 4 minutes ago.
      </CText>
    </template>
    <template #footer="{ close }">
      <div class="popover-title__actions">
        <CButton
          size="sm"
          @click="pause(close)"
          >Pause</CButton
        >
        <CButton
          size="sm"
          variant="primary"
          @click="close"
          >Open</CButton
        >
      </div>
    </template>
  </CPopover>
</template>

<style scoped>
  .popover-title__line {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }

  .popover-title__actions {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
