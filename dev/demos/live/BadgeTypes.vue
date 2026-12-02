<script setup lang="ts">
  import { CBadge, CButton } from '../../../src';
</script>

<template>
  <div class="badge-types">
    <CBadge
      :value="12"
      color="neutral"
    >
      <CButton variant="outline">Selected</CButton>
    </CBadge>

    <CBadge
      :value="8"
      color="success"
    >
      <CButton variant="outline">Healthy</CButton>
    </CBadge>

    <CBadge
      :value="4"
      color="warning"
    >
      <CButton variant="outline">Degraded</CButton>
    </CBadge>

    <CBadge
      :value="2"
      color="error"
    >
      <CButton variant="outline">Offline</CButton>
    </CBadge>

    <CBadge
      :value="6"
      color="info"
    >
      <CButton variant="outline">Syncing</CButton>
    </CBadge>

    <CBadge
      :value="5"
      color="primary"
    >
      <CButton variant="outline">Queued</CButton>
    </CBadge>
  </div>
</template>

<style scoped>
  .badge-types {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    align-items: center;
  }
</style>
