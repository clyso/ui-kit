<script setup lang="ts">
  import { CSparkline, CStatCard } from '../../../src';

  // Three series: throughput over a day, replication lag with a spike, and a
  // worker count that changes in steps. The `null` values leave a gap where
  // the agent did not answer.
  const throughput = [
    270, 290, 280, 320, 330, 350, 340, 370, 360, 380, 390, 370, 400, 390, 410,
    420, 400, 430, 410, 420, 440, 420, 412,
  ];
  const lag = [
    1.2, 1.1, 1.3, 1.2, 1.4, 1.3, 1.6, 1.5, 1.7, 1.4, 1.8, 1.7, 2, 1.5, 2.6,
    2.1, 2.8, 2.5, 3, 2.7, 2.2, 2.9, 2.4,
  ];
  const workers = [6, 6, 8, 8, 8, 7, 7, null, null, 9, 9, 8, 8, 8];
</script>

<template>
  <ul class="spark-cards">
    <li>
      <CStatCard
        label="Throughput · 24 h"
        :value="412"
        unit="MiB/s"
        color="success"
        delta="18.4%"
        trend="up"
        sentiment="good"
        note="vs the day before"
      >
        <template #chart>
          <CSparkline
            :data="throughput"
            area
          />
        </template>
      </CStatCard>
    </li>
    <li>
      <CStatCard
        label="Replication lag"
        :value="2.4"
        unit="s"
        color="error"
        delta="0.8 s"
        trend="up"
        sentiment="bad"
        note="spike at 13:48"
      >
        <template #chart>
          <CSparkline :data="lag" />
        </template>
      </CStatCard>
    </li>
    <li>
      <CStatCard
        label="Active workers"
        :value="8"
        unit="/ 12"
        delta="stable"
        trend="flat"
        note="the agent missed two readings"
      >
        <template #chart>
          <CSparkline
            :data="workers"
            :min="0"
            :max="12"
          />
        </template>
      </CStatCard>
    </li>
  </ul>
</template>

<style scoped>
  /* Columns that fill the row, at least 240 px: more cards a row on a
     wide screen, one a row on a phone. */
  .spark-cards {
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
