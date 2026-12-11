<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue';
  import { CLoading } from '../../../src';

  // The playground's CLoading. Over the whole window it would hold the
  // page, its props included, for as long as `loading` stays on: the scene
  // ends the wait after a moment, as the app would once its work is done.
  // Switch `loading` off and on to see it again.
  defineOptions({ inheritAttrs: false });

  const props = defineProps<{
    loading?: boolean;
    fullscreen?: boolean;
    text?: string;
  }>();

  const ended = ref(false);
  let timer = 0;

  watch(
    () => props.fullscreen && props.loading,
    (waiting) => {
      window.clearTimeout(timer);
      ended.value = false;

      if (waiting) {
        timer = window.setTimeout(() => {
          ended.value = true;
        }, 3000);
      }
    },
    { immediate: true },
  );

  onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <CLoading
    v-bind="$attrs"
    :loading="loading && !ended"
    :fullscreen="fullscreen"
    >{{ text }}</CLoading
  >
</template>
