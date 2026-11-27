<script setup lang="ts">
  import { CButton, CGreetingBanner } from '../../../src';
</script>

<template>
  <CGreetingBanner
    title="Good afternoon, Anna"
    eyebrow="Tuesday, 24 November"
    color="blue"
    :level="1"
  >
    <b>2 migrations</b> in flight;
    <CButton
      variant="link"
      color="primary"
      href="#stockholm-1"
      >Stockholm-1</CButton
    >
    is rebalancing, about 20 minutes left.
  </CGreetingBanner>
</template>
