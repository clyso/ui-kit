<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CTagInput } from '../../../src';

  const tags = ref(['team:billing', 'retain:7y']);
  const error = ref('');

  function validate(tag: string): string | undefined {
    if (/\s/.test(tag)) {
      return `“${tag}” is not a valid label. A label cannot contain spaces.`;
    }

    if (!/^[^:]+:[^:]+$/.test(tag)) {
      return `“${tag}” is not a valid label. Write a key and a value, for example team:billing.`;
    }

    return undefined;
  }
</script>

<template>
  <CField
    class="tag-labels"
    label="Bucket labels"
    hint="A key and a value, separated by a colon."
    :error="error"
  >
    <CTagInput
      v-model="tags"
      v-model:error="error"
      :validate="validate"
      placeholder="Add a label…"
      clearable
    />
  </CField>
</template>

<style scoped>
  .tag-labels {
    width: min(420px, 100%);
  }
</style>
