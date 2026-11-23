<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CTabs } from '../../../src';

  // The tabs only: the app keeps the open tab in its address and draws the
  // page under the row itself (a RouterView in an app).
  const tab = ref('pools');

  const TABS = [
    { key: 'overview', label: 'Overview' },
    { key: 'pools', label: 'Pools', count: 14 },
    { key: 'gateways', label: 'Gateways', count: 3 },
    { key: 'settings', label: 'Settings' },
  ];

  const PAGES: Record<string, string> = {
    overview: 'Reef 18.2.7 on 48 servers, health OK.',
    pools: '14 pools, 2.4 PiB used of 3 PiB.',
    gateways: '3 gateways answer at s3.eu-central.clyso.cloud.',
    settings: 'Replication, quotas and alerts of this cluster.',
  };

  const address = computed(() => `/clusters/ceph-prod-03/${tab.value}`);
</script>

<template>
  <div class="tabs-pages">
    <CTabs
      v-model="tab"
      :tabs="TABS"
      label="ceph-prod-03"
    />
    <p class="tabs-pages__address">{{ address }}</p>
    <p class="tabs-pages__page">{{ PAGES[tab] }}</p>
  </div>
</template>

<style scoped>
  .tabs-pages {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }

  .tabs-pages__address {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }

  .tabs-pages__page {
    margin: 0;
    font-size: var(--d-text-base);
    color: var(--fg-1);
  }
</style>
