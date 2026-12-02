<script setup lang="ts">
  import { ref } from 'vue';
  import { CAccordion, CAccordionItem, CSwitch, CTag } from '../../../src';

  const open = ref<(string | number)[]>(['replication']);
  const single = ref(false);
</script>

<template>
  <div class="accordion-settings">
    <CSwitch v-model="single">One section at a time</CSwitch>

    <CAccordion
      v-model="open"
      :single="single"
    >
      <CAccordionItem
        name="replication"
        title="Replication"
        extra="3 fields"
      >
        Copies of every bucket go from Frankfurt to Lisbon as they arrive.
        Asynchronous is the default; synchronous only for two sites that both
        take writes.
      </CAccordionItem>
      <CAccordionItem
        name="policies"
        title="Bucket policies"
      >
        <template #extra>
          <CTag
            color="success"
            dot
            >12 active</CTag
          >
        </template>
        Lifecycle rules, object lock and what each bucket replicates.
      </CAccordionItem>
      <CAccordionItem
        name="audit"
        title="Audit"
        extra="on"
      >
        Every bucket logs who read and wrote what. Logs are kept for 90 days.
      </CAccordionItem>
      <CAccordionItem
        name="archive"
        title="Archive tier"
        extra="needs a licence"
        disabled
      />
    </CAccordion>
  </div>
</template>

<style scoped>
  .accordion-settings {
    display: grid;
    gap: var(--space-4);
    width: 100%;
    max-width: 560px;
  }
</style>
