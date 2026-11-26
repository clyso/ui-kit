<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCard, CLoading, CText } from '../../../src';

  const loading = ref(false);

  const events = Array.from({ length: 40 }, (_, index) => ({
    id: index,
    text: `osd.${(index * 7) % 48} reported in · pg 3.${(index * 13).toString(16)} active+clean`,
  }));
</script>

<template>
  <div class="loading-tall">
    <CButton
      size="sm"
      @click="loading = !loading"
      >{{ loading ? 'Stop' : 'Start loading' }}</CButton
    >
    <CLoading
      :loading="loading"
      label="Reloading the log"
    >
      <CCard title="Cluster log">
        <ol class="loading-tall__list">
          <li
            v-for="event in events"
            :key="event.id"
          >
            <CText
              tag="div"
              mono
              >{{ event.text }}</CText
            >
          </li>
        </ol>
      </CCard>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-tall {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: min(560px, 100%);
  }

  .loading-tall > :last-child {
    width: 100%;
  }

  .loading-tall__list {
    display: grid;
    gap: var(--space-1);
    padding-left: var(--space-5);
    margin: 0;
  }
</style>
