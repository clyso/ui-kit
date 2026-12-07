<script setup lang="ts">
  import { provideButtonColor } from '../../composables/useButtonColor';
  import type { Color } from '../../types/color';

  // The alert's actions: a `soft` or `ghost` button in them takes the
  // alert's colour unless it sets one. The close button is outside, so it
  // stays neutral.
  const props = defineProps<{ color: Color }>();

  provideButtonColor(() => props.color);
</script>

<template>
  <div class="c-alert__actions">
    <slot></slot>
  </div>
</template>
