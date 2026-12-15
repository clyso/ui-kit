<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CInput,
    CSelect,
    useToast,
    type FormRules,
  } from '../../../src';
  import { CITIES } from '../select-data';

  // The playground's props go to the form, but its model and rules are
  // this scene's own; the slot text it has no use for.
  defineOptions({ inheritAttrs: false });
  defineProps<{ text?: string }>();

  interface Bucket {
    bucket: string;
    region: string | null;
  }

  const model = reactive<Bucket>({ bucket: '', region: null });

  const rules: FormRules<Bucket> = {
    bucket: [
      { required: true },
      {
        pattern: /^[a-z0-9-]+$/,
        message: 'Use only lowercase letters, digits and hyphens.',
      },
    ],
    region: { required: true },
  };

  // Called only when every check passes.
  const toast = useToast();

  function save(bucket: Bucket): void {
    toast.success({ title: 'Bucket created', description: bucket.bucket });
  }
</script>

<template>
  <CForm
    v-bind="{ ...$attrs, model, rules }"
    @submit="save"
  >
    <CField
      name="bucket"
      label="Bucket name"
    >
      <CInput
        v-model="model.bucket"
        placeholder="invoices-2026"
      />
    </CField>

    <CField
      name="region"
      label="Data location"
    >
      <CSelect
        v-model="model.region"
        :options="CITIES"
        placeholder="Choose a city"
      />
    </CField>

    <template #actions>
      <CButton type="reset">Reset</CButton>
      <CButton
        type="submit"
        variant="solid"
        >Create bucket</CButton
      >
    </template>
  </CForm>
</template>
