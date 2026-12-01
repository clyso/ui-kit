<script setup lang="ts">
  import { CButton, CGreetingBanner, CText } from '../../../src';
</script>

<template>
  <CGreetingBanner
    title="Good afternoon, Anna"
    eyebrow="Tuesday, 24 November"
    color="blue"
    :level="1"
  >
    <CText
      size="lg"
      strong
      >2 migrations</CText
    >
    in flight;
    <CButton
      variant="link"
      color="primary"
      href="#stockholm-1"
      >Stockholm-1</CButton
    >
    is rebalancing, about 20 minutes left.
  </CGreetingBanner>
</template>
