<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CText } from '../../../src';

  const shown = ref(false);
</script>

<template>
  <CText tag="p">
    Replication to Stockholm is paused.
    <CButton
      variant="link"
      color="primary"
      @click="shown = !shown"
      >{{ shown ? 'Hide details' : 'Show details' }}</CButton
    >
    or read the
    <CButton
      variant="link"
      color="primary"
      href="https://docs.ceph.com/"
      >runbook</CButton
    >.
  </CText>
</template>
