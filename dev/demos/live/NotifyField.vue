<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSegmented } from '../../../src';

  const OPTIONS = [
    { value: 'off', label: 'Off' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
  ];

  const digest = ref('daily');
</script>

<template>
  <CField
    class="notify-field"
    label="Email digest"
    hint="Takes effect immediately."
  >
    <CSegmented
      v-model="digest"
      :options="OPTIONS"
      block
    />
  </CField>
</template>

<style scoped>
  .notify-field {
    width: min(320px, 100%);
  }
</style>
