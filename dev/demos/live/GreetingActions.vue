<script setup lang="ts">
  import { CButton, CGreetingBanner } from '../../../src';
</script>

<template>
  <CGreetingBanner
    class="greeting-actions"
    eyebrow="Thursday, 19 November"
    title="Good evening, Jonas"
    subtitle="Stockholm-1 is rebalancing: 12 placement groups left, about 20 minutes."
    tall
  >
    <template #actions>
      <CButton
        variant="primary"
        size="sm"
        >Open stockholm-1</CButton
      >
      <CButton size="sm">All clusters</CButton>
    </template>
  </CGreetingBanner>
</template>

<style scoped>
  .greeting-actions {
    width: 100%;
  }
</style>
