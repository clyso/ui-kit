<script setup lang="ts">
  import { CAlert, CButton, CCodeBlock } from '../../../src';
</script>

<template>
  <div class="alert-custom">
    <CAlert
      color="warning"
      icon="lock"
    >
      <template #title>
        Bucket
        <CButton
          variant="link"
          color="primary"
          href="#photos-frankfurt"
          >photos-frankfurt</CButton
        >
        is locked
      </template>
      Object lock keeps every version for 30 days; deletes wait until then.
    </CAlert>

    <CAlert
      color="neutral"
      :icon="false"
      title="Run it from the CLI"
    >
      <CCodeBlock
        code="ceph osd pool set photos-frankfurt pg_num 512"
        language="shell"
        plain
      />
    </CAlert>
  </div>
</template>

<style scoped>
  .alert-custom {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
