<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CStatCard } from '../../../src';

  const refreshing = ref(false);

  // A slow answer. The numbers on screen stay, dimmed, until the answer
  // arrives.
  function refresh(): void {
    // The button is not disabled during the refresh, because a disabled
    // button loses the keyboard focus to the page. Instead, a press during
    // the refresh does nothing.
    if (refreshing.value) {
      return;
    }

    refreshing.value = true;
    setTimeout(() => (refreshing.value = false), 1500);
  }
</script>

<template>
  <div class="stat-states">
    <CButton
      size="sm"
      icon="refresh"
      @click="refresh"
      >Refresh</CButton
    >

    <ul class="stat-states__row">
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
          note="No reads in the last hour"
          :loading="refreshing"
        />
      </li>
      <li>
        <CStatCard
          label="Used"
          :value="61"
          unit="%"
          stale="12 min old"
          note="the agent is not answering"
          :loading="refreshing"
        />
      </li>
      <li>
        <CStatCard
          label="Objects"
          :value="1204331"
          size="sm"
          :loading="refreshing"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
  .stat-states {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  /* Columns that fill the row, at least 240 px: more cards a row on a
     wide screen, one a row on a phone. */
  .stat-states__row {
    display: grid;
    grid-template-columns: repeat(
      auto-fill,
      minmax(min(100%, var(--page-stat-min-w)), 1fr)
    );
    gap: var(--space-3);
    justify-self: stretch;
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
