<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CCopyAs, useToast } from '../../../src';
  import { DRAIN_FORMATS } from '../patterns-data';

  // Beside the form's own action: the same drain, written for the runbook.
  const format = ref('chorusctl');
  const toast = useToast();
</script>

<template>
  <div class="copy-as-form">
    <CButton variant="primary">Drain node</CButton>
    <CCopyAs
      v-model:format="format"
      :formats="DRAIN_FORMATS"
      @copy="
        (chosen) =>
          toast.info({ title: `${chosen.label} copied`, duration: 3000 })
      "
    />
  </div>
</template>

<style scoped>
  .copy-as-form {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
  }
</style>
