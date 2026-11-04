<script setup lang="ts">
  import { CBadge, CButton, type StatusType } from '../../../src';

  defineProps<{
    value?: number;
    max?: number;
    dot?: boolean;
    type?: StatusType;
    showZero?: boolean;
    text?: string;
  }>();
</script>

<template>
  <CBadge
    :value="value"
    :max="max"
    :dot="dot"
    :type="type"
    :show-zero="showZero"
  >
    <CButton variant="secondary">Alerts</CButton>
  </CBadge>
</template>
