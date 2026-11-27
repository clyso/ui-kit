<script setup lang="ts">
  import { ref } from 'vue';
  import { CLogViewer } from '../../../src';
  import { logLines } from '../log-data';

  // The last 2,000 lines of 100,000; older pages load as the top is reached.
  const TOTAL = 100_000;
  const PAGE = 2_000;
  const lines = ref(logLines(PAGE, TOTAL - PAGE));
  const loading = ref(false);

  function loadOlder(): void {
    const first = Number(lines.value[0]?.id ?? 0);

    if (loading.value || first <= 0) {
      return;
    }

    loading.value = true;
    // Your API call for the page before the first loaded line.
    window.setTimeout(() => {
      const from = Math.max(0, first - PAGE);
      const end = Date.now() - (TOTAL - first) * 400;

      lines.value = [...logLines(first - from, from, end), ...lines.value];
      loading.value = false;
    }, 500);
  }
</script>

<template>
  <CLogViewer
    :lines="lines"
    :total="TOTAL"
    :loading="loading"
    aria-label="osd.12, the last day"
    @load-older="loadOlder"
  />
</template>
