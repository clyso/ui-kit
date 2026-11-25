<script setup lang="ts">
  import { provideButtonSize } from '../../composables/useButtonSize';
  import type { ButtonSize } from '../../types/button';

  // The result's actions: the buttons in it take the result's size unless
  // they set one. Their colours and kinds stay the app's.
  const props = defineProps<{ size: ButtonSize }>();

  provideButtonSize(() => props.size);
</script>

<template>
  <div class="c-result__actions">
    <slot></slot>
  </div>
</template>
