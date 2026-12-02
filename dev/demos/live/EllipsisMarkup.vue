<script setup lang="ts">
  import { CEllipsis, CText } from '../../../src';
</script>

<template>
  <div class="ellipsis-markup">
    <CEllipsis placement="bottom">
      <CText
        tone="strong"
        strong
        >ceph-prod-03</CText
      >
      · Frankfurt · 36 servers · 2.4 PiB used of 3 PiB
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
</style>
