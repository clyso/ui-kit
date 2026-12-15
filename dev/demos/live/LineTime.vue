<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CLineChart, CText, type LineSeries } from '../../../src';

  // A week of client throughput, a reading every 10 seconds: 60 480 a
  // cluster, from Thursday 3 December 2026. Busy office hours, quiet
  // nights and weekend; on Tuesday afternoon a rebalance after a disk
  // swap in Frankfurt nearly doubles it for an hour.
  const STEP = 10_000;
  const HOUR = 3_600_000;
  const START = new Date(2026, 11, 3).getTime();
  const times = Array.from(
    { length: (7 * 24 * HOUR) / STEP },
    (_, i) => START + i * STEP,
  );

  function week(base: number, peak: number, seed: number): number[] {
    return times.map((_, i) => {
      const hours = (i * STEP) / HOUR;
      const hour = hours % 24;
      // Thursday first: days 2 and 3 are Saturday and Sunday.
      const day = Math.floor(hours / 24);
      const office = Math.max(0, Math.sin(((hour - 6) / 16) * Math.PI));
      const busy = day === 2 || day === 3 ? 0.3 : 1;
      // Noise with no pattern a reader would see.
      const hash = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      const noise = (hash - Math.floor(hash) - 0.5) * 0.08;
      const rebalance =
        seed === 1 && day === 5 && hour >= 14 && hour < 15 ? 1.9 : 1;

      return Math.round(
        (base + office * busy * (peak - base)) * (1 + noise) * rebalance,
      );
    });
  }

  const SERIES: LineSeries[] = [
    { name: 'Frankfurt', data: week(160, 680, 1) },
    { name: 'Stockholm', data: week(100, 450, 2) },
  ];

  // The period the reader zoomed into: an app would load finer readings
  // for it, or move the dashboard's time range.
  const period = ref<[number, number] | null>(null);
  const when = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
  const shown = computed(() =>
    period.value
      ? `Zoomed to ${when.format(period.value[0])} – ${when.format(period.value[1])}`
      : 'The whole week is shown. Drag across the chart to zoom in.',
  );
</script>

<template>
  <div class="line-time">
    <CLineChart
      v-model:zoom="period"
      title="Client throughput · 7 d · MiB/s"
      :series="SERIES"
      :timestamps="times"
    />
    <CText
      size="sm"
      tone="muted"
      >{{ shown }}</CText
    >
  </div>
</template>

<style scoped>
  .line-time {
    display: grid;
    gap: var(--space-3);
    width: 100%;
  }
</style>
