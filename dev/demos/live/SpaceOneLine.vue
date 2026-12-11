<script setup lang="ts">
  import { CCard, CCopyButton, CEllipsis, CSpace, CTag } from '../../../src';

  const objectKey =
    'backups/ceph-prod-fra/2026-12-10/rbd/volume-7f3c2a91-snapshot.tar.zst';
</script>

<template>
  <CCard
    title="Last backup"
    class="space-one-line"
  >
    <CSpace :wrap="false">
      <CEllipsis :tail="16">{{ objectKey }}</CEllipsis>
      <CTag
        color="success"
        dot
        >Verified</CTag
      >
      <CCopyButton
        :value="objectKey"
        label="Copy the object key"
        icon-only
      />
    </CSpace>
  </CCard>
</template>

<style scoped>
  .space-one-line {
    width: min(360px, 100%);
  }
</style>
