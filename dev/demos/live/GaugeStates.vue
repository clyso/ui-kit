<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CGauge } from '../../../src';

  // The first reading is on its way: the ring says so. Reload keeps the
  // reading on screen, dimmed, until the new one comes.
  const loading = ref(true);
  const oslo = ref<number | null>(null);
  let timer = setTimeout(() => {
    oslo.value = 6.1;
    loading.value = false;
  }, 1500);

  onBeforeUnmount(() => clearTimeout(timer));

  function reload(): void {
    loading.value = true;
    timer = setTimeout(() => (loading.value = false), 1500);
  }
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
    <section>
      <CGauge
        label="Network · Oslo"
        :value="oslo"
        :max="10"
        :sub="oslo === null ? undefined : `${oslo} / 10 Gbps`"
        :loading="loading"
      />
      <CButton
        size="sm"
        icon="refresh"
        :disabled="loading"
        @click="reload"
        >Reload</CButton
      >
    </section>
  </div>
</template>

<style scoped>
  .gauge-states {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
  }

  .gauge-states section {
    display: grid;
    gap: var(--space-3);
    justify-items: center;
  }
</style>
