<script setup lang="ts">
  import { CField, CUploadDrop } from '../../../src';
</script>

<template>
  <div class="upload-zones">
    <CField
      label="Error"
      error="“bundle.zip” is not an accepted type."
    >
      <CUploadDrop accept=".pem,.crt" />
    </CField>

    <CField label="Disabled">
      <CUploadDrop
        accept=".pem,.crt"
        disabled
      />
    </CField>
  </div>
</template>

<style scoped>
  .upload-zones {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--space-4);
    width: min(560px, 100%);
  }
</style>
