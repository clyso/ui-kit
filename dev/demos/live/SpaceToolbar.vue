<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CInput, CSelect, CSpace } from '../../../src';

  const search = ref('');
  const city = ref<string | null>(null);
  const cities = [
    { value: 'frankfurt', label: 'Frankfurt' },
    { value: 'stockholm', label: 'Stockholm' },
  ];
</script>

<template>
  <CSpace
    justify="space-between"
    class="space-toolbar"
  >
    <CSpace>
      <CInput
        v-model="search"
        type="search"
        size="sm"
        placeholder="Search clusters"
        aria-label="Search clusters"
        clearable
      />
      <CSelect
        v-model="city"
        size="sm"
        :options="cities"
        placeholder="All cities"
        aria-label="City"
        clearable
      />
    </CSpace>
    <CButton
      variant="solid"
      size="sm"
      icon="add"
      >Add cluster</CButton
    >
  </CSpace>
</template>

<style scoped>
  .space-toolbar {
    width: 100%;
  }
</style>
