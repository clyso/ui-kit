<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSegmented } from '../../../src';

  const FORMATS = [
    { value: 'html', label: 'HTML' },
    { value: 'text', label: 'Plain text' },
  ];

  const OPTIONS = [
    { value: 'off', label: 'Off' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
  ];

  const format = ref('html');
  const digest = ref('daily');
</script>

<template>
  <div class="notify-field">
    <CField label="Email format">
      <CSegmented
        v-model="format"
        :options="FORMATS"
      />
    </CField>

    <CField
      label="Email digest"
      hint="Takes effect immediately."
    >
      <CSegmented
        v-model="digest"
        :options="OPTIONS"
        block
      />
    </CField>
  </div>
</template>

<style scoped>
  .notify-field {
    display: grid;
    gap: var(--space-4);
    width: min(320px, 100%);
  }
</style>
