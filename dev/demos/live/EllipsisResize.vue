<script setup lang="ts">
  import { CEllipsis } from '../../../src';
</script>

<template>
  <div class="ellipsis-resize">
    <p class="ellipsis-resize__hint">
      Drag the corner: the tooltip comes and goes.
    </p>
    <div class="ellipsis-resize__box">
      <CEllipsis
        >s3://eu-central/ceph-prod-03/replication-target-archive-2024-q3</CEllipsis
      >
      <CEllipsis :lines="2"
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

  .ellipsis-resize__hint {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--fg-3);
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
