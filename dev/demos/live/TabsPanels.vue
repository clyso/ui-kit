<script setup lang="ts">
  import { ref } from 'vue';
  import { CTabs, CText, type TabItem } from '../../../src';

  const tab = ref('servers');

  const tabs: TabItem<string>[] = [
    { key: 'servers', label: 'Servers', count: 48 },
    { key: 'drives', label: 'Drives', count: 312 },
    { key: 'alerts', label: 'Alerts', count: 3, countColor: 'warning' },
    { key: 'archive', label: 'Archive', disabled: true },
  ];
</script>

<template>
  <CTabs
    v-model="tab"
    class="tabs-panels"
    :items="tabs"
    aria-label="Inventory"
  >
    <template #default="{ active }">
      <CText
        v-if="active === 'servers'"
        class="tabs-panels__text"
        tag="p"
      >
        48 servers in Frankfurt, Lisbon and Oslo. 6 of them are waiting for a
        cluster.
      </CText>
      <CText
        v-else-if="active === 'drives'"
        class="tabs-panels__text"
        tag="p"
      >
        312 drives are tracked. 4 of them are past 80% of their rated writes.
      </CText>
      <CText
        v-else
        class="tabs-panels__text"
        tag="p"
      >
        3 alerts are waiting: a fan in Oslo and two drives in Lisbon.
      </CText>
    </template>
  </CTabs>
</template>

<style scoped>
  .tabs-panels {
    width: 100%;
  }

  .tabs-panels .tabs-panels__text {
    margin: var(--space-4) 0 0;
  }
</style>
