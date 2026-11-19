<script setup lang="ts">
  import { CEllipsis } from '../../../src';
</script>

<template>
  <div class="ellipsis-markup">
    <CEllipsis placement="bottom">
      <strong>ceph-prod-03</strong> · Frankfurt · 36 servers · 2.4 PiB used of 3
      PiB
    </CEllipsis>
  </div>
</template>

<style scoped>
  .ellipsis-markup {
    width: 240px;
    max-width: 100%;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .ellipsis-markup strong {
    font-weight: 600;
    color: var(--fg-1);
  }
</style>
