<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CResult, CStackedBar, type StackItem } from '../../../src';
  import { POOLS } from '../chart-data';

  // Nine pools: past the first few, the rest fold into one part.
  const MANY: StackItem[] = [
    ...POOLS,
    { label: 'rbd-vienna', value: 28 },
    { label: 'cephfs-meta', value: 14 },
    { label: 'logs', value: 9 },
    { label: 'tmp', value: 4 },
  ];

  // The first load has no parts yet: a skeleton. Reload keeps them on
  // screen, dimmed, until the new totals come.
  const loading = ref(true);
  const capacity = ref<StackItem[]>([]);
  const pools = ref<StackItem[]>([]);
  let timer = setTimeout(() => {
    capacity.value = MANY;
    loading.value = false;
  }, 1500);

  onBeforeUnmount(() => clearTimeout(timer));

  function reload(): void {
    loading.value = true;
    timer = setTimeout(() => (loading.value = false), 1500);
  }
</script>

<template>
  <div class="stack-states">
    <CStackedBar
      title="Capacity by pool · 1.5 PiB used"
      :data="capacity"
      other-text="Smaller pools"
      :loading="loading"
    />
    <CButton
      size="sm"
      icon="refresh"
      :disabled="loading"
      @click="reload"
      >Reload</CButton
    >

    <CStackedBar
      title="Capacity by pool · Helsinki"
      :data="[]"
      empty-text="No pools on this cluster"
    />

    <CStackedBar
      title="Capacity by pool · Oslo"
      :data="pools"
    >
      <template #empty>
        <CResult
          size="sm"
          icon="database"
          title="No pools yet"
          description="A pool holds the data of one class of storage."
        >
          <template #actions>
            <CButton
              size="sm"
              icon="add"
              @click="pools = POOLS"
              >Add pools</CButton
            >
          </template>
        </CResult>
      </template>
    </CStackedBar>
  </div>
</template>

<style scoped>
  .stack-states {
    display: grid;
    gap: var(--space-5);
    justify-items: start;
    width: 100%;
    max-width: 720px;
  }

  .stack-states > :not(button) {
    justify-self: stretch;
  }
</style>
