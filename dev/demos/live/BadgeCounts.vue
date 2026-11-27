<script setup lang="ts">
  import { CBadge, CButton } from '../../../src';
</script>

<template>
  <div class="badge-counts">
    <CBadge :value="3">
      <CButton
        variant="secondary"
        aria-label="Alerts, 3 new"
        >Alerts</CButton
      >
    </CBadge>

    <CBadge :value="128">
      <CButton
        variant="secondary"
        aria-label="Inbox, 128 unread"
        >Inbox</CButton
      >
    </CBadge>

    <CBadge dot>
      <CButton
        variant="secondary"
        aria-label="Activity, something changed"
        >Activity</CButton
      >
    </CBadge>

    <CBadge
      dot
      color="info"
    >
      <CButton
        variant="secondary"
        icon="bell"
        label="Notifications, new"
      />
    </CBadge>
  </div>
</template>

<style scoped>
  .badge-counts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-6);
    align-items: center;
  }
</style>
