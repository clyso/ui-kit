<script setup lang="ts">
  import { CGauge } from '../../../src';
</script>

<template>
  <div class="gauge-states">
    <CGauge
      label="Storage used"
      :value="847"
      :max="1322"
      sub="847 / 1322 TiB"
      :details="[
        { label: 'Used', value: '847.2 TiB' },
        { label: 'Free', value: '474.8 TiB' },
        { label: 'Limit', value: '80% · 1057.6 TiB' },
      ]"
    />
    <CGauge
      label="Memory · worker-3"
      :value="92"
      sub="over threshold"
    />
    <CGauge
      label="Network"
      :value="2.4"
      :max="10"
      sub="2.4 / 10 Gbps"
    />
    <CGauge
      label="Network · Vienna"
      :value="null"
    />
    <CGauge
      label="Network · Oslo"
      :value="null"
      loading
    />
  </div>
</template>

<style scoped>
  .gauge-states {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
  }
</style>
