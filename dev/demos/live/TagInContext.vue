<script setup lang="ts">
  import { CTag } from '../../../src';

  const CLUSTERS = [
    { name: 'ceph-prod-fra', type: 'success', state: 'Healthy' },
    { name: 'ceph-backup-sto', type: 'warning', state: 'Degraded' },
    { name: 'ceph-lab-ams', type: 'neutral', state: 'Paused' },
  ] as const;
</script>

<template>
  <div class="tag-context">
    <h4 class="tag-context__title">
      ceph-prod-fra
      <CTag
        type="success"
        dot
        >Healthy</CTag
      >
    </h4>

    <ul class="tag-context__rows">
      <li
        v-for="cluster in CLUSTERS"
        :key="cluster.name"
        class="tag-context__row"
      >
        <span class="tag-context__name">{{ cluster.name }}</span>
        <CTag
          :type="cluster.type"
          dot
          >{{ cluster.state }}</CTag
        >
      </li>
    </ul>
  </div>
</template>

<style scoped>
  .tag-context {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(420px, 100%);
  }

  .tag-context__title {
    display: flex;
    gap: var(--space-2);
    align-items: center;
    margin: 0;
    font-family: var(--font-display);
    font-size: var(--fs-h5);
    font-weight: 600;
    color: var(--fg-1);
  }

  .tag-context__rows {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .tag-context__row {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
    padding: var(--space-2) 0;
    font-size: var(--fs-sm);
    color: var(--fg-1);
    border-top: var(--bw-hair) solid var(--line);
  }

  .tag-context__row:first-child {
    border-top: 0;
  }

  .tag-context__name {
    font-family: var(--font-mono);
  }
</style>
