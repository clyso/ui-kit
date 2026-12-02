<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CTabs, CText } from '../../../src';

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
      :items="TABS"
      aria-label="ceph-prod-03"
    />
    <CText
      tag="p"
      mono
      size="sm"
      tone="muted"
      >{{ address }}</CText
    >
    <CText
      tag="p"
      tone="strong"
      >{{ PAGES[tab] }}</CText
    >
  </div>
</template>

<style scoped>
  .tabs-pages {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
