<script setup lang="ts">
  import { CUploadItem, CUploadList } from '../../../src';
</script>

<template>
  <CUploadList
    class="upload-statuses"
    aria-label="Certificates"
  >
    <CUploadItem
      name="ca-bundle.pem"
      :size="8294"
    />
    <CUploadItem
      name="rgw-prod-eu-central.pem"
      :size="3482"
      status="pending"
    />
    <CUploadItem
      name="rgw-prod-us-east.pem"
      :size="3482"
      status="uploading"
      :percentage="46"
    />
    <CUploadItem
      name="osd-cluster-ca.crt"
      :size="2253"
      status="success"
      href="CUploadDrop"
    />
    <CUploadItem
      name="legacy-gateway.crt"
      :size="11981"
      status="error"
    />
    <CUploadItem
      name="expired-2024.pem"
      :size="3174"
      status="deleting"
    />
  </CUploadList>
</template>

<style scoped>
  .upload-statuses {
    width: min(460px, 100%);
  }
</style>
