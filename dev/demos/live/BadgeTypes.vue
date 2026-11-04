<script setup lang="ts">
  import { CBadge, CButton } from '../../../src';
</script>

<template>
  <div class="badge-types">
    <CBadge
      :value="12"
      type="neutral"
    >
      <CButton variant="secondary">Selected</CButton>
    </CBadge>

    <CBadge
      :value="8"
      type="success"
    >
      <CButton variant="secondary">Healthy</CButton>
    </CBadge>

    <CBadge
      :value="4"
      type="warning"
    >
      <CButton variant="secondary">Degraded</CButton>
    </CBadge>

    <CBadge
      :value="2"
      type="error"
    >
      <CButton variant="secondary">Offline</CButton>
    </CBadge>

    <CBadge
      :value="6"
      type="info"
    >
      <CButton variant="secondary">Syncing</CButton>
    </CBadge>

    <CBadge
      :value="5"
      type="brand"
    >
      <CButton variant="secondary">Queued</CButton>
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
