<script setup lang="ts">
  import { CAvatar, CBadge } from '../../../src';
</script>

<template>
  <div class="avatar-status">
    <CBadge
      dot
      color="success"
    >
      <CAvatar name="Camila Ortega, online" />
    </CBadge>
    <CBadge
      dot
      color="warning"
    >
      <CAvatar name="Tobias Weber, away" />
    </CBadge>
    <CBadge
      dot
      color="neutral"
    >
      <CAvatar name="Lena Ho, offline" />
    </CBadge>
  </div>
</template>

<style scoped>
  .avatar-status {
    display: flex;
    gap: var(--space-5);
    align-items: center;
  }
</style>
