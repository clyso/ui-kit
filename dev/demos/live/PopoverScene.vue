<script setup lang="ts">
  import { CButton, CPopover } from '../../../src';

  defineProps<{
    placement?: 'bottom-start' | 'bottom-end';
    trigger?: 'click' | 'hover';
    flush?: boolean;
    width?: number | string;
    label?: string;
    text?: string;
  }>();
</script>

<template>
  <CPopover
    :placement="placement"
    :trigger="trigger"
    :flush="flush"
    :width="width"
    :label="label"
  >
    <CButton>Details</CButton>
    <template #content>{{ text }}</template>
  </CPopover>
</template>
