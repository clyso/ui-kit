<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDescriptionItem,
    CDescriptionList,
    CSegmented,
  } from '../../../src';

  const column = ref(1);
  const loading = ref(false);
  // The last pair across every column, or in one like the rest.
  const span = ref<'all' | 1>('all');
</script>

<template>
  <div class="description-bucket">
    <div class="description-bucket__controls">
      <CSegmented
        v-model="column"
        size="sm"
        aria-label="Columns"
        :options="[
          { value: 1, label: '1 column' },
          { value: 2, label: '2 columns' },
          { value: 3, label: '3 columns' },
        ]"
      />
      <CSegmented
        v-model="span"
        size="sm"
        aria-label="The description's span"
        :options="[
          { value: 'all', label: 'span=&quot;all&quot;' },
          { value: 1, label: 'span 1' },
        ]"
      />
      <CButton
        size="sm"
        @click="loading = !loading"
        >{{ loading ? 'Loaded' : 'Loading' }}</CButton
      >
    </div>

    <CDescriptionList
      title="Details"
      :column="column"
      :loading="loading"
    >
      <template #extra>
        <CButton
          variant="ghost"
          size="xs"
          icon="edit"
          >Edit</CButton
        >
      </template>

      <CDescriptionItem label="Owner">Anna Schmidt</CDescriptionItem>
      <CDescriptionItem label="Cluster">Production, Frankfurt</CDescriptionItem>
      <CDescriptionItem
        label="Bucket ID"
        type="id"
        >b-7d4f01-9a2c-4e11-b0d3</CDescriptionItem
      >
      <CDescriptionItem label="Objects">1,204,331</CDescriptionItem>
      <CDescriptionItem label="Size">412.6 GB</CDescriptionItem>
      <CDescriptionItem label="Lifecycle rule"></CDescriptionItem>
      <CDescriptionItem
        label="Description"
        :span="span"
        >Holiday photos from the shops, kept for seven years under the retention
        policy of the marketing team.</CDescriptionItem
      >
    </CDescriptionList>
  </div>
</template>

<style scoped>
  .description-bucket {
    display: grid;
    gap: var(--space-5);
    width: 100%;
  }

  .description-bucket__controls {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }
</style>
