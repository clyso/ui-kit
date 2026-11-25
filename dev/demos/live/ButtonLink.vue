<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton } from '../../../src';

  const shown = ref(false);
</script>

<template>
  <p class="button-link">
    Replication to Stockholm is paused.
    <CButton
      variant="link-accent"
      @click="shown = !shown"
      >{{ shown ? 'Hide details' : 'Show details' }}</CButton
    >
    or read the
    <CButton
      variant="link-accent"
      href="https://docs.ceph.com/"
      >runbook</CButton
    >.
  </p>
</template>

<style scoped>
  .button-link {
    margin: 0;
    font-size: var(--d-text-base);
    color: var(--fg-2);
  }
</style>
