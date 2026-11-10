<script setup lang="ts">
  import { ref } from 'vue';
  import { CTabs, type TabItem } from '../../../src';

  const tab = ref('servers');

  const tabs: TabItem[] = [
    { key: 'servers', label: 'Servers', count: 48 },
    { key: 'drives', label: 'Drives', count: 312 },
    { key: 'alerts', label: 'Alerts', count: 3, alert: true },
    { key: 'archive', label: 'Archive', disabled: true },
  ];
</script>

<template>
  <CTabs
    v-model="tab"
    class="tabs-panels"
    :tabs="tabs"
    label="Inventory"
  >
    <template #default="{ active }">
      <p
        v-if="active === 'servers'"
        class="tabs-panels__text"
      >
        48 servers in Frankfurt, Lisbon and Oslo; 6 wait for a cluster.
      </p>
      <p
        v-else-if="active === 'drives'"
        class="tabs-panels__text"
      >
        312 drives tracked, 4 of them past 80% of their rated writes.
      </p>
      <p
        v-else
        class="tabs-panels__text"
      >
        3 alerts wait: a fan in Oslo, two drives in Lisbon.
      </p>
    </template>
  </CTabs>
</template>

<style scoped>
  .tabs-panels {
    width: 100%;
  }

  .tabs-panels__text {
    margin: var(--space-4) 0 0;
    font-size: var(--d-text-base);
    color: var(--fg-2);
  }
</style>
