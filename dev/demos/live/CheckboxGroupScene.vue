<script setup lang="ts">
  import { CCheckbox, CCheckboxGroup, type ChoiceValue } from '../../../src';

  defineProps<{ modelValue?: ChoiceValue[] }>();
  defineEmits<{ 'update:modelValue': [value: ChoiceValue[]] }>();
</script>

<template>
  <CCheckboxGroup
    v-bind="$attrs"
    :model-value="modelValue ?? []"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <CCheckbox value="mcb-prod">mcb-prod</CCheckbox>
    <CCheckbox value="mcb-dr">mcb-dr</CCheckbox>
    <CCheckbox value="lab-1">lab-1</CCheckbox>
  </CCheckboxGroup>
</template>
