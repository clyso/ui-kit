<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CLoading, CStatCard } from '../../../src';

  const refreshing = ref(false);
  const lag = ref(2.4);
  const objects = ref(847);

  // A slow answer: the cards stay, dimmed, until the new numbers come.
  function refresh(): void {
    // Not disabled while it runs: a disabled button drops the keyboard's
    // focus to the page. A press meanwhile does nothing.
    if (refreshing.value) {
      return;
    }

    refreshing.value = true;
    setTimeout(() => {
      lag.value = Math.round((1.5 + Math.random() * 2) * 10) / 10;
      objects.value += Math.round(Math.random() * 20);
      refreshing.value = false;
    }, 1500);
  }
</script>

<template>
  <div class="loading-stats">
    <CButton
      size="sm"
      icon="refresh"
      @click="refresh"
      >Refresh</CButton
    >

    <CLoading
      :loading="refreshing"
      label="Refreshing"
    >
      <ul class="loading-stats__row">
        <li>
          <CStatCard
            label="Replication lag"
            :value="lag"
            :precision="1"
            unit="s"
            footnote="vs 1 h ago"
          />
        </li>
        <li>
          <CStatCard
            label="Objects replicated"
            :value="objects"
            unit="TiB"
            type="success"
            footnote="today"
          />
        </li>
      </ul>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-stats {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  /* As wide as the two cards, so the spinner stands between them. */
  .loading-stats > :last-child {
    width: min(100%, 612px);
  }

  .loading-stats__row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: var(--space-3);
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
