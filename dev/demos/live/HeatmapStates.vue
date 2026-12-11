<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CHeatmap, CResult } from '../../../src';
  import { REPLICATION } from '../chart-data';

  // The first load has no rows yet: a skeleton grid. Reload keeps them on
  // screen, dimmed, until the new readings come.
  const loading = ref(true);
  const volume = ref<(number | null)[][]>([]);
  let timer = setTimeout(() => {
    volume.value = REPLICATION;
    loading.value = false;
  }, 1500);

  onBeforeUnmount(() => clearTimeout(timer));

  function reload(): void {
    loading.value = true;
    timer = setTimeout(() => (loading.value = false), 1500);
  }
</script>

<template>
  <div class="heatmap-states">
    <section>
      <CHeatmap
        title="Replication volume · last 7 days · GiB"
        :data="volume"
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
    <CHeatmap
      title="Replication volume · Vienna · last 7 days"
      :data="[]"
      empty-text="No replication from Vienna this week"
    />
    <CHeatmap
      title="Replication volume · Helsinki · last 7 days"
      :data="[]"
    >
      <template #empty>
        <CResult
          size="sm"
          icon="policies"
          title="No replication yet"
          description="Set up a policy to copy this cluster's buckets."
        >
          <template #actions>
            <CButton
              size="sm"
              icon="add"
              >Add policy</CButton
            >
          </template>
        </CResult>
      </template>
    </CHeatmap>
  </div>
</template>

<style scoped>
  .heatmap-states {
    display: grid;
    gap: var(--space-7);
    width: 100%;
    max-width: 640px;
  }

  .heatmap-states section {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
  }

  .heatmap-states section > :first-child {
    justify-self: stretch;
  }
</style>
