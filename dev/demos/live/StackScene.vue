<script setup lang="ts">
  import { CCard, CStack, CTag, CText } from '../../../src';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CStack
    v-bind="$attrs"
    class="stack-scene"
  >
    <CCard
      size="sm"
      title="Health"
    >
      <CTag
        color="success"
        dot
        >Healthy</CTag
      >
    </CCard>
    <CCard
      size="sm"
      title="Raw capacity"
    >
      <CText>1.2 PiB of 2 PiB</CText>
    </CCard>
    <CCard
      size="sm"
      title="Objects"
    >
      <CText>48.2 M in 12 buckets</CText>
    </CCard>
  </CStack>
</template>

<style scoped>
  /* The playground's whole width, so `align` and `justify` have room. */
  .stack-scene {
    width: 100%;
  }
</style>
