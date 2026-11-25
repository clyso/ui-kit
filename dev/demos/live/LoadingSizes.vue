<script setup lang="ts">
  import { CCard, CLoading } from '../../../src';

  const SIZES = [
    { size: 'sm', title: 'A small card' },
    { size: 'md', title: 'The default' },
    { size: 'lg', title: 'A whole panel' },
  ] as const;
</script>

<template>
  <div class="loading-sizes">
    <CLoading
      v-for="item in SIZES"
      :key="item.size"
      loading
      :delay="0"
      :size="item.size"
      label="Refreshing"
    >
      <CCard :title="item.title">
        <p class="loading-sizes__text">
          Frankfurt: 36 OSDs up, 2.4 PiB raw, replication 4 min behind.
        </p>
      </CCard>
    </CLoading>
  </div>
</template>

<style scoped>
  .loading-sizes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--space-4);
    width: 100%;
  }

  .loading-sizes__text {
    min-height: 96px;
    margin: 0;
  }
</style>
