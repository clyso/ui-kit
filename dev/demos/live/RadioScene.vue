<script setup lang="ts">
  import { CRadio, CRadioGroup, type ChoiceValue } from '../../../src';

  defineProps<{ modelValue?: ChoiceValue | null }>();
  defineEmits<{ 'update:modelValue': [value: ChoiceValue | null] }>();
</script>

<template>
  <CRadioGroup
    v-bind="$attrs"
    :model-value="modelValue ?? null"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <CRadio value="async">Async replication</CRadio>
    <CRadio value="sync">Sync replication</CRadio>
    <CRadio value="manual">Manual</CRadio>
  </CRadioGroup>
</template>
