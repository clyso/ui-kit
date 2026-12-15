<script setup lang="ts">
  import { computed, reactive, ref } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CKeyValueInput,
    CText,
    type KeyValuePair,
  } from '../../../src';

  // An object's user metadata, sent as x-amz-meta-* headers: lower-case
  // names, US-ASCII values, at most ten here.
  const model = reactive({
    metadata: [
      { key: 'project', value: 'atlas' },
      { key: 'retention', value: '7y' },
    ] as KeyValuePair[],
  });
  const editor = ref<InstanceType<typeof CKeyValueInput> | null>(null);
  const saved = ref('');

  const count = computed(
    () => model.metadata.filter((pair) => pair.key || pair.value).length,
  );

  function validateKey(key: string): string | undefined {
    if (key.toLowerCase().startsWith('x-amz-')) {
      return 'Leave out the x-amz-meta- prefix. It is added for you.';
    }

    return undefined;
  }

  function validateValue(value: string): string | undefined {
    return /^[\x20-\x7e]*$/.test(value)
      ? undefined
      : 'Use only plain ASCII characters, because S3 sends metadata as HTTP headers.';
  }

  function save(): void {
    const issues = editor.value?.validate() ?? [];

    saved.value =
      issues.length > 0 ? '' : `Saved ${count.value} entries on report-q3.pdf.`;
  }
</script>

<template>
  <CForm
    class="kv-metadata"
    :model="model"
    @submit="save"
  >
    <CField
      name="metadata"
      label="Object metadata"
      hint="A key can contain lowercase letters, digits and dashes."
    >
      <CKeyValueInput
        ref="editor"
        v-model="model.metadata"
        key-prefix="x-amz-meta-"
        key-placeholder="project"
        value-placeholder="atlas"
        :key-pattern="/[a-z0-9-]+/"
        :validate-key="validateKey"
        :validate-value="validateValue"
        :max="10"
      />
    </CField>

    <template #actions>
      <CText
        class="kv-metadata__note"
        role="status"
        tone="muted"
        >{{ saved }}</CText
      >
      <CButton
        type="submit"
        variant="solid"
        >Save metadata</CButton
      >
    </template>
  </CForm>
</template>

<style scoped>
  .kv-metadata {
    width: min(560px, 100%);
  }

  .kv-metadata__note {
    align-self: center;
  }
</style>
