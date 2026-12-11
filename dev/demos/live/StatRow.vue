<script setup lang="ts">
  import { CStatCard } from '../../../src';
</script>

<template>
  <ul class="stat-row">
    <li>
      <CStatCard
        label="Servers"
        :value="48"
        note="6 wait for a cluster"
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
        note="vs last week"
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
        note="vs 1 h ago"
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
        note="since Monday"
        to="/CStatCard"
      />
    </li>
  </ul>
</template>

<style scoped>
  /* Columns that fill the row, at least 240 px: more cards a row on a
     wide screen, one a row on a phone. */
  .stat-row {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--page-stat-min-w)), 1fr)
    );
    gap: var(--space-3);
    width: 100%;
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
