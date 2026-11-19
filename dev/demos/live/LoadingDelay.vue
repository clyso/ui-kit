<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCard, CLoading } from '../../../src';

  const loading = ref(false);
  const took = ref<number>();

  function load(ms: number): void {
    // Not disabled while it runs: a disabled button drops the keyboard's
    // focus to the page. A press meanwhile does nothing.
    if (loading.value) {
      return;
    }

    loading.value = true;
    took.value = undefined;
    setTimeout(() => {
      loading.value = false;
      took.value = ms;
    }, ms);
  }
</script>

<template>
  <div class="loading-delay">
    <div class="loading-delay__actions">
      <CButton
        size="sm"
        @click="load(120)"
        >Answer in 120 ms</CButton
      >
      <CButton
        size="sm"
        @click="load(260)"
        >In 260 ms</CButton
      >
      <CButton
        size="sm"
        @click="load(1500)"
        >In 1.5 s</CButton
      >
    </div>

    <CLoading :loading="loading">
      <CCard title="Placement groups">
        <p class="loading-delay__text">
          {{
            took === undefined
              ? '2,048 groups, all active and clean.'
              : `Answered in ${took} ms.`
          }}
        </p>
      </CCard>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-delay {
    display: grid;
    gap: var(--space-3);
    width: min(420px, 100%);
  }

  .loading-delay__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .loading-delay__text {
    margin: 0;
  }
</style>
