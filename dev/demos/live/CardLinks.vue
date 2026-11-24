<script setup lang="ts">
  import { CCard, CTag } from '../../../src';

  const CLUSTERS = [
    { name: 'ceph-prod-fra', state: 'Healthy', type: 'success', nodes: 12 },
    { name: 'ceph-backup-sto', state: 'Degraded', type: 'warning', nodes: 6 },
    { name: 'ceph-lab-ams', state: 'Paused', type: 'neutral', nodes: 3 },
  ] as const;
</script>

<template>
  <div class="card-links">
    <CCard
      v-for="cluster in CLUSTERS"
      :key="cluster.name"
      :title="cluster.name"
      size="sm"
      :href="`#${cluster.name}`"
    >
      <template #extra>
        <CTag
          :type="cluster.type"
          dot
          >{{ cluster.state }}</CTag
        >
      </template>
      {{ cluster.nodes }} nodes
    </CCard>
  </div>
</template>

<style scoped>
  .card-links {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--space-3);
    width: 100%;
    font-size: var(--fs-sm);
  }
</style>
