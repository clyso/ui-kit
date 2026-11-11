<script setup lang="ts">
  import { CButton, CPopover } from '../../../src';

  // The playground's props go through to the popover as they are.
  defineOptions({ inheritAttrs: false });

  defineProps<{ text?: string }>();
</script>

<template>
  <CPopover v-bind="$attrs">
    <CButton>Details</CButton>
    <template #content>{{ text }}</template>
  </CPopover>
</template>
