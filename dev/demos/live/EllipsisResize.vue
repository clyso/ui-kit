<script setup lang="ts">
  import { CEllipsis, CText } from '../../../src';
</script>

<template>
  <div class="ellipsis-resize">
    <CText
      tag="p"
      size="sm"
      tone="muted"
    >
      Drag the corner of the box to resize it. The tooltip with the full text
      appears only while the text is cut.
    </CText>
    <div class="ellipsis-resize__box">
      <CEllipsis
        >s3://eu-central/ceph-prod-03/replication-target-archive-2024-q3</CEllipsis
      >
      <CEllipsis :lineClamp="2"
        >Replication to Stockholm is paused until the link to the second site is
        back; writes keep going to Frankfurt and are copied when it
        returns.</CEllipsis
      >
    </div>
  </div>
</template>

<style scoped>
  .ellipsis-resize {
    display: grid;
    gap: var(--space-2);
    width: 100%;
  }

  .ellipsis-resize__box {
    display: grid;
    gap: var(--space-3);
    box-sizing: border-box;
    width: 260px;
    min-width: 120px;
    max-width: 100%;
    padding: var(--space-3);
    overflow: hidden;
    font-size: var(--fs-sm);
    color: var(--fg-1);
    resize: horizontal;
    border: var(--bw-hair) dashed var(--border);
  }
</style>
