<script setup lang="ts">
  import { CBadge } from '../../../src';

  const HOSTS = [
    { name: 'storage-01', online: true },
    { name: 'storage-02', online: true },
    { name: 'storage-03', online: false },
  ];
</script>

<template>
  <div class="badge-inline">
    <ul class="badge-inline__hosts">
      <li
        v-for="host in HOSTS"
        :key="host.name"
      >
        <CBadge
          dot
          :type="host.online ? 'success' : 'error'"
        />
        {{ host.name }}
        <span class="badge-inline__state">{{
          host.online ? 'online' : 'offline'
        }}</span>
      </li>
    </ul>

    <p class="badge-inline__line">
      Open alerts
      <CBadge :value="7" />
    </p>
  </div>
</template>

<style scoped>
  .badge-inline {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .badge-inline__hosts {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .badge-inline__hosts li {
    display: flex;
    gap: var(--space-2);
    align-items: center;
  }

  .badge-inline__state {
    font-size: var(--d-text-meta);
    color: var(--fg-3);
  }

  .badge-inline__line {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    margin: 0;
  }
</style>
