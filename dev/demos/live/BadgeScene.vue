<script setup lang="ts">
  import { CBadge, CButton, type Color } from '../../../src';

  defineProps<{
    value?: number;
    max?: number;
    dot?: boolean;
    color?: Color;
    showZero?: boolean;
    text?: string;
  }>();
</script>

<template>
  <CBadge
    :value="value"
    :max="max"
    :dot="dot"
    :color="color"
    :show-zero="showZero"
  >
    <CButton variant="secondary">Alerts</CButton>
  </CBadge>
</template>
