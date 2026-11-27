<script setup lang="ts">
  import { CStatCard } from '../../../src';
</script>

<template>
  <ul class="stat-row">
    <li>
      <CStatCard
        label="Servers"
        :value="48"
        footnote="6 wait for a cluster"
      />
    </li>
    <li>
      <CStatCard
        label="Raw capacity"
        :value="1.92"
        :precision="1"
        unit="PB"
        delta="4%"
        trend="up"
        footnote="vs last week"
      />
    </li>
    <li>
      <CStatCard
        label="Replication lag"
        :value="2.4"
        unit="s"
        color="warning"
        delta="0.6 s"
        trend="down"
        sentiment="good"
        footnote="vs 1 h ago"
      />
    </li>
    <li>
      <CStatCard
        label="Failed drives"
        :value="3"
        color="error"
        delta="2"
        trend="up"
        sentiment="bad"
        footnote="since Monday"
        to="/CStatCard"
      />
    </li>
  </ul>
</template>

<style scoped>
  /* Cards capped at 300 px, left aligned, never stretched across the page. */
  .stat-row {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 300px));
    gap: var(--space-3);
    width: 100%;
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
