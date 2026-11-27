<script setup lang="ts">
  import { computed, useAttrs } from 'vue';
  import { CField, CSlider } from '../../../src';

  // The playground's slider in a field whose label reads the value, as the
  // examples advise.
  defineOptions({ inheritAttrs: false });

  const props = defineProps<{
    modelValue?: number | [number, number];
    range?: boolean;
    min?: number;
    max?: number;
    ariaLabel?: string;
  }>();

  const emit = defineEmits<{
    'update:modelValue': [value: number | [number, number] | undefined];
  }>();

  const attrs = useAttrs();

  // Everything else the playground hands in, but its slot text.
  const bindings = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });

  const reading = computed(() => {
    const value = props.modelValue;

    return Array.isArray(value) ? `${value[0]}–${value[1]}` : `${value ?? ''}`;
  });
</script>

<template>
  <CField :label="`${ariaLabel ?? 'Value'} · ${reading}`">
    <CSlider
      v-bind="bindings"
      :model-value="modelValue"
      :range="range"
      :min="min"
      :max="max"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </CField>
</template>
