<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CInput,
    CKeyValueInput,
    useToast,
    type FormRules,
    type KeyValuePair,
  } from '../../../src';

  const model = reactive({
    bucket: 'media-frankfurt',
    labels: [
      { key: 'env', value: 'production' },
      { key: 'env', value: 'staging' },
    ] as KeyValuePair[],
  });

  const labels = ref<InstanceType<typeof CKeyValueInput> | null>(null);
  const toast = useToast();

  // The rows check themselves; the form asks them, so a submit marks every
  // wrong row and is refused while one is left.
  const rules: FormRules = {
    bucket: [{ required: true }],
    labels: [
      {
        validator: () =>
          (labels.value?.validate().length ?? 0) > 0
            ? 'Fix the labels marked above.'
            : undefined,
      },
    ],
  };

  function save(): void {
    const kept = model.labels.filter((pair) => pair.key || pair.value);

    toast.success(`Saved ${kept.length} labels on ${model.bucket}.`);
  }
</script>

<template>
  <CForm
    class="kv-form"
    :model="model"
    :rules="rules"
    validate-on="blur"
    @submit="save"
  >
    <CField
      name="bucket"
      label="Bucket"
    >
      <CInput v-model="model.bucket" />
    </CField>

    <CField
      name="labels"
      label="Labels"
      hint="Each key can have only one value."
    >
      <CKeyValueInput
        ref="labels"
        v-model="model.labels"
        key-placeholder="env"
        value-placeholder="production"
      />
    </CField>

    <CButton
      type="submit"
      variant="solid"
      >Save labels</CButton
    >
  </CForm>
</template>

<style scoped>
  .kv-form {
    width: min(520px, 100%);
  }
</style>
