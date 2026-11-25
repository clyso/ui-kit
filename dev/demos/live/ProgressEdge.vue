<script setup lang="ts">
  import { computed, onBeforeUnmount, ref } from 'vue';
  import { CButton, CCard, CProgress } from '../../../src';

  // A rebalance that moves on every half second, then ends green.
  const moved = ref(0);
  const TOTAL = 640;
  let timer = 0;

  const percentage = computed(() => Math.round((moved.value / TOTAL) * 100));
  const done = computed(() => moved.value >= TOTAL);

  function start(): void {
    window.clearInterval(timer);
    moved.value = 0;
    timer = window.setInterval(() => {
      moved.value = Math.min(TOTAL, moved.value + 32);

      if (moved.value >= TOTAL) {
        window.clearInterval(timer);
      }
    }, 500);
  }

  start();
  onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <div class="progress-edge">
    <CCard
      title="Rebalancing rbd-ssd"
      :meta="done ? 'Done' : `${moved} / ${TOTAL} PGs`"
      flush
    >
      <p class="progress-edge__text">
        Placement groups move to the three new OSDs on host fra-07.
      </p>
      <CProgress
        size="xs"
        flush
        aria-label="Rebalancing rbd-ssd"
        :percentage="percentage"
        :type="done ? 'success' : 'neutral'"
        :processing="!done"
      />
    </CCard>
    <CButton
      size="sm"
      variant="tertiary"
      icon="refresh"
      :disabled="!done"
      @click="start"
      >Run again</CButton
    >
  </div>
</template>

<style scoped>
  .progress-edge {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
    max-width: 360px;
  }

  .progress-edge > :first-child {
    justify-self: stretch;
  }

  .progress-edge__text {
    padding: 0 var(--space-4) var(--space-4);
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }
</style>
