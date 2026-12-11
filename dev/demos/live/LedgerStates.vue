<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CLedger, type LedgerRecord } from '../../../src';
  import { LEDGER } from '../patterns-data';

  // The first load has no records yet: skeleton entries. Reload keeps them
  // on screen, dimmed, until the new ones come.
  const loading = ref(true);
  const entries = ref<LedgerRecord[]>([]);
  let timer = setTimeout(() => {
    entries.value = LEDGER.slice(0, 3);
    loading.value = false;
  }, 1500);

  onBeforeUnmount(() => clearTimeout(timer));

  function reload(): void {
    loading.value = true;
    timer = setTimeout(() => (loading.value = false), 1500);
  }
</script>

<template>
  <div class="ledger-states">
    <CLedger
      title="Trust ledger · last 24 h"
      :data="entries"
      :show-filter="false"
      :level="4"
      :loading="loading"
    />
    <CButton
      size="sm"
      icon="refresh"
      :disabled="loading"
      @click="reload"
      >Reload</CButton
    >
  </div>
</template>

<style scoped>
  .ledger-states {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  .ledger-states > :first-child {
    justify-self: stretch;
  }
</style>
