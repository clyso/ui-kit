<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue';
  import { CButton, CCard, CLoading, CTitle } from '../../../src';

  const counting = ref(false);
  const objects = ref(1204331);
  let timer = 0;

  // A recount: the card stays, dimmed, until the new number comes.
  function recount(): void {
    if (counting.value) {
      return;
    }

    counting.value = true;
    timer = window.setTimeout(() => {
      objects.value += Math.round(Math.random() * 400);
      counting.value = false;
    }, 1500);
  }

  onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="loading-spinning">
    <CButton
      size="sm"
      icon="refresh"
      @click="recount"
      >Recount</CButton
    >

    <!-- The number stands where the spinner does: it steps aside while
         the spinner is drawn, and is back as the spinner goes. -->
    <CLoading
      v-slot="{ spinning }"
      :loading="counting"
    >
      <CCard title="Objects in photos">
        <CTitle
          class="loading-spinning__number"
          :class="{ 'loading-spinning__number--aside': spinning }"
          tag="div"
          :level="2"
          >{{ objects.toLocaleString('en-US') }}</CTitle
        >
      </CCard>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-spinning {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: min(100%, 320px);
  }

  .loading-spinning > :last-child {
    width: 100%;
  }

  .loading-spinning__number {
    text-align: center;
  }

  .loading-spinning__number--aside {
    opacity: 0;
  }
</style>
