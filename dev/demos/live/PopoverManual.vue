<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopover } from '../../../src';

  const show = ref(false);
</script>

<template>
  <div class="popover-manual">
    <CPopover
      v-model:show="show"
      trigger="manual"
      placement="right"
    >
      <CButton icon="info">Quota</CButton>
      <template #content>Photos uses 812 GiB of its 1 TiB quota.</template>
    </CPopover>
    <CButton
      variant="ghost"
      @click="show = !show"
      >{{ show ? 'Hide' : 'Show' }} the quota note</CButton
    >
  </div>
</template>

<style scoped>
  .popover-manual {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }
</style>
