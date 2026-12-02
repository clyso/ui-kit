<script setup lang="ts">
  import { CAccordion, CAccordionItem } from '../../../src';

  defineOptions({ inheritAttrs: false });
</script>

<template>
  <CAccordion
    v-bind="$attrs"
    class="accordion-scene"
  >
    <CAccordionItem
      name="replication"
      title="Replication"
      extra="Frankfurt → Stockholm"
      >Every bucket is copied to Stockholm within a minute of a
      change.</CAccordionItem
    >
    <CAccordionItem
      name="lifecycle"
      title="Lifecycle"
      >Objects older than 90 days move to the cold pool.</CAccordionItem
    >
    <CAccordionItem
      name="encryption"
      title="Encryption"
      disabled
      >Turned on by the cluster's owner.</CAccordionItem
    >
  </CAccordion>
</template>

<style scoped>
  /* A fixed width: open or shut, the frame stays the same size. */
  .accordion-scene {
    box-sizing: border-box;
    width: 460px;
    max-width: 100%;
  }
</style>
