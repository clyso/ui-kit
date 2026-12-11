<script setup lang="ts">
  import { CSparkline, CStatCard } from '../../../src';

  const replicated = [
    612, 640, 655, 690, 702, 731, 760, 778, 801, 815, 834, 847,
  ];
  const queue = [
    9.1, 9.8, 10.4, 11.9, 12.2, 13.8, 14.1, 15.6, 16.0, 17.3, 17.9, 18.2,
  ];
  const lag = [3.4, 3.1, 3.3, 2.9, 3.0, 2.8, 2.7, 2.9, 2.6, 2.5, 2.6, 2.4];
  const errors = [
    0.02,
    0.03,
    0.02,
    null,
    null,
    0.03,
    0.04,
    0.03,
    0.05,
    0.04,
    0.05,
    0.04,
  ];
  const today = [2.1, 2.6, 3.4, 4.0, 5.2, 6.1, 7.4, 8.0, 9.3, 10.1, 11.6, 12.4];
</script>

<template>
  <div class="stat-trend">
    <ul class="stat-trend__row">
      <li>
        <CStatCard
          label="Objects replicated"
          :value="847"
          unit="TiB"
          color="success"
          delta="12.4 TiB"
          trend="up"
          sentiment="good"
          note="today"
        >
          <template #chart>
            <CSparkline :data="replicated" />
          </template>
        </CStatCard>
      </li>
      <li>
        <CStatCard
          label="Queue depth"
          :value="18.2"
          :precision="1"
          unit="k"
          color="warning"
          delta="4.1 k"
          trend="up"
          sentiment="bad"
          note="vs 1 h ago"
        >
          <template #chart>
            <CSparkline
              :data="queue"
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
          delta="0.6 s"
          trend="down"
          sentiment="good"
          note="vs 1 h ago"
        >
          <template #chart>
            <CSparkline :data="lag" />
          </template>
        </CStatCard>
      </li>
      <li>
        <CStatCard
          label="Error rate"
          value="0.04"
          unit="%"
          delta="0.01 pp"
          trend="up"
          sentiment="bad"
          note="two readings missing"
        >
          <template #chart>
            <CSparkline
              :data="errors"
              color="error"
            />
          </template>
        </CStatCard>
      </li>
    </ul>

    <CStatCard
      class="stat-trend__hero"
      label="Objects replicated today"
      :value="12.4"
      :precision="1"
      unit="TiB"
      color="success"
      size="lg"
      delta="3.2 TiB"
      trend="up"
      sentiment="good"
      note="vs yesterday"
    >
      <template #chart>
        <CSparkline
          :data="today"
          area
        />
      </template>
    </CStatCard>
  </div>
</template>

<style scoped>
  .stat-trend {
    display: grid;
    gap: var(--space-4);
    width: 100%;
  }

  /* Columns that fill the row, at least 240 px: more cards a row on a
     wide screen, one a row on a phone. */
  .stat-trend__row {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--page-stat-min-w)), 1fr)
    );
    gap: var(--space-3);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .stat-trend__hero {
    max-width: 460px;
  }
</style>
