<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CField,
    CKeyValueInput,
    type KeyValuePair,
  } from '../../../src';

  // An object's user metadata, sent as x-amz-meta-* headers: lower-case
  // names, US-ASCII values, at most ten here.
  const metadata = ref<KeyValuePair[]>([
    { key: 'project', value: 'atlas' },
    { key: 'retention', value: '7y' },
  ]);
  const editor = ref<InstanceType<typeof CKeyValueInput> | null>(null);
  const saved = ref('');

  const count = computed(
    () => metadata.value.filter((pair) => pair.key || pair.value).length,
  );

  function validateKey(key: string): string | undefined {
    if (key.toLowerCase().startsWith('x-amz-')) {
      return 'Leave out the x-amz-meta- prefix: it is added for you.';
    }

    return undefined;
  }

  function validateValue(value: string): string | undefined {
    return /^[\x20-\x7e]*$/.test(value)
      ? undefined
      : 'Only plain ASCII: S3 sends metadata as headers.';
  }

  function save(): void {
    const issues = editor.value?.validate() ?? [];

    saved.value =
      issues.length > 0 ? '' : `Saved ${count.value} entries on report-q3.pdf.`;
  }
</script>

<template>
  <form
    class="kv-metadata"
    @submit.prevent="save"
  >
    <CField
      label="Object metadata"
      hint="Lower-case letters, digits and dashes in a key."
    >
      <CKeyValueInput
        ref="editor"
        v-model="metadata"
        key-prefix="x-amz-meta-"
        key-placeholder="project"
        value-placeholder="atlas"
        :key-pattern="/[a-z0-9-]+/"
        :validate-key="validateKey"
        :validate-value="validateValue"
        :max="10"
      />
    </CField>

    <div class="kv-metadata__foot">
      <CButton
        type="submit"
        variant="primary"
        >Save metadata</CButton
      >
      <span
        class="kv-metadata__note"
        role="status"
        >{{ saved }}</span
      >
    </div>
  </form>
</template>

<style scoped>
  .kv-metadata {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    width: min(560px, 100%);
  }

  .kv-metadata__foot {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
  }

  .kv-metadata__note {
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
