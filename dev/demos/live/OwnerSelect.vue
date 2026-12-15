<script setup lang="ts">
  import { ref } from 'vue';
  import { CAvatar, CSelect, type SelectValue } from '../../../src';

  const people = [
    { value: 'anna', label: 'Anna Schmidt', description: 'Storage' },
    { value: 'ben', label: 'Ben Carter', description: 'Network' },
    { value: 'chloe', label: 'Chloé Martin', description: 'Storage' },
    { value: 'david', label: 'David Kim', description: 'Security' },
  ];

  const owner = ref<SelectValue | null>('anna');
</script>

<template>
  <CSelect
    v-model="owner"
    class="owner-select"
    :options="people"
    filterable
    aria-label="Owner"
  >
    <template #icon="{ option }">
      <CAvatar
        size="xs"
        decorative
        :name="option.label"
      />
    </template>
  </CSelect>
</template>

<style scoped>
  .owner-select {
    width: min(320px, 100%);
  }
</style>
