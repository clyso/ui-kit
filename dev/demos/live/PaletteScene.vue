<script setup lang="ts">
  import { computed, useAttrs } from 'vue';
  import { CButton, CCommandPalette, type SelectEntry } from '../../../src';

  // The playground's palette behind a button: the props are the panel's,
  // and `show` is the playground's own, so the panel and the code follow.
  defineOptions({ inheritAttrs: false });

  const props = defineProps<{ options: SelectEntry[] }>();
  const attrs = useAttrs();

  // Everything the playground hands in but its slot text.
  const bindings = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });

  function open(): void {
    (attrs['onUpdate:show'] as ((show: boolean) => void) | undefined)?.(true);
  }
</script>

<template>
  <CButton
    icon="search"
    @click="open"
    >Open the palette</CButton
  >
  <CCommandPalette
    v-bind="bindings"
    :options="props.options"
  />
</template>
