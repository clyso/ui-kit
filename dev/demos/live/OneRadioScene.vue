<script setup lang="ts">
  import { ref } from 'vue';
  import { CRadio, CRadioGroup, type ChoiceValue } from '../../../src';

  defineProps<{
    value?: ChoiceValue;
    disabled?: boolean;
    label?: string;
    text?: string;
  }>();

  const mode = ref<ChoiceValue | null>('async');
</script>

<template>
  <CRadioGroup v-model="mode">
    <CRadio value="async">Async replication</CRadio>
    <CRadio
      value="sync"
      :disabled="disabled"
      :label="label"
      >{{ text }}</CRadio
    >
    <CRadio value="manual">Manual</CRadio>
  </CRadioGroup>
</template>
