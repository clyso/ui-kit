<script setup lang="ts">
  import { computed, useAttrs } from 'vue';
  import { CTerminal } from '../../../src';
  import { completeCeph, runCeph } from '../terminal-data';

  // The playground's terminal: its props from the panel, and a pretend
  // Ceph CLI to answer what is typed when `interactive` is on.
  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();
  const props = computed(() => {
    const { text: _text, ...rest } = attrs;

    return rest;
  });
</script>

<template>
  <!-- Made again when `interactive` or `prompt` changes: both set up the
       prompt the terminal starts with. -->
  <CTerminal
    :key="`${attrs.interactive}/${attrs.prompt}`"
    v-bind="props"
    :run="runCeph"
    :complete="completeCeph"
  />
</template>
