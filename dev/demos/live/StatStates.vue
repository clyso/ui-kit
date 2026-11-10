<script setup lang="ts">
  import { CStatCard } from '../../../src';
</script>

<template>
  <ul class="stat-states">
    <li>
      <CStatCard
        label="Objects"
        loading
      />
    </li>
    <li>
      <CStatCard
        label="Read latency"
        unit="ms"
        footnote="No reads in the last hour"
      />
    </li>
    <li>
      <CStatCard
        label="Used"
        :value="61"
        unit="%"
        stale="12 min old"
        footnote="the agent is not answering"
      />
    </li>
    <li>
      <CStatCard
        label="Objects"
        :value="1204331"
        size="sm"
      />
    </li>
  </ul>
</template>

<style scoped>
  .stat-states {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 300px));
    gap: var(--space-3);
    width: 100%;
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
