<script setup lang="ts">
  import { CTag, CText, CTitle } from '../../../src';

  const CLUSTERS = [
    { name: 'ceph-prod-fra', type: 'success', state: 'Healthy' },
    { name: 'ceph-backup-sto', type: 'warning', state: 'Degraded' },
    { name: 'ceph-lab-ams', type: 'neutral', state: 'Paused' },
  ] as const;
</script>

<template>
  <div class="tag-context">
    <CTitle
      class="tag-context__title"
      :level="4"
    >
      ceph-prod-fra
      <CTag
        color="success"
        dot
        >Healthy</CTag
      >
    </CTitle>

    <ul class="tag-context__rows">
      <li
        v-for="cluster in CLUSTERS"
        :key="cluster.name"
        class="tag-context__row"
      >
        <CText
          tone="strong"
          mono
          >{{ cluster.name }}</CText
        >
        <CTag
          :color="cluster.type"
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
    border-top: var(--bw-hair) solid var(--line);
  }

  .tag-context__row:first-child {
    border-top: 0;
  }
</style>
