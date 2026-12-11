<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CColumnPicker,
    CInput,
    CSelect,
    type TableColumn,
  } from '../../../src';

  interface Bucket {
    name: string;
    owner: string;
    city: string;
    objects: number;
  }

  const CITIES = [
    { value: 'Frankfurt', label: 'Frankfurt' },
    { value: 'Stockholm', label: 'Stockholm' },
  ];

  const columns = ref<TableColumn<Bucket>[]>([
    { key: 'name', label: 'Bucket' },
    { key: 'owner', label: 'Owner' },
    { key: 'city', label: 'City', hidden: true },
    { key: 'objects', label: 'Objects', type: 'number', align: 'right' },
  ]);

  const search = ref('');
  const city = ref<string | null>(null);
</script>

<template>
  <div class="column-picker-sizes">
    <div class="column-picker-sizes__bar">
      <CInput
        v-model="search"
        type="search"
        size="sm"
        placeholder="Search buckets"
        aria-label="Search buckets"
        clearable
      />
      <CSelect
        v-model="city"
        size="sm"
        :options="CITIES"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
      <CColumnPicker v-model:columns="columns" />
    </div>

    <div class="column-picker-sizes__bar">
      <CInput
        v-model="search"
        type="search"
        placeholder="Search buckets"
        aria-label="Search buckets"
        clearable
      />
      <CSelect
        v-model="city"
        :options="CITIES"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
      <CColumnPicker
        v-model:columns="columns"
        size="md"
      />
    </div>

    <div class="column-picker-sizes__bar">
      <CInput
        v-model="search"
        type="search"
        size="lg"
        placeholder="Search buckets"
        aria-label="Search buckets"
        clearable
      />
      <CSelect
        v-model="city"
        size="lg"
        :options="CITIES"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
      <CColumnPicker
        v-model:columns="columns"
        size="lg"
      />
    </div>

    <div class="column-picker-sizes__bar">
      <CInput
        v-model="search"
        type="search"
        size="touch"
        placeholder="Search buckets"
        aria-label="Search buckets"
        clearable
      />
      <CSelect
        v-model="city"
        size="touch"
        :options="CITIES"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
      <CColumnPicker
        v-model:columns="columns"
        size="touch"
      />
    </div>
  </div>
</template>

<style scoped>
  .column-picker-sizes {
    display: grid;
    gap: var(--space-4);
    width: 100%;
  }

  .column-picker-sizes__bar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }
</style>
