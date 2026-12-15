<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CInput,
    CInputNumber,
    CSelect,
    useToast,
    type FormRules,
    type SelectValue,
  } from '../../../src';
  import { CITIES } from '../select-data';

  const TAKEN = ['logs', 'backups', 'media'];

  const model = reactive({
    bucket: '',
    region: null as SelectValue | null,
    quota: 500 as number | null,
  });

  const checking = ref(false);
  const saving = ref(false);
  const toast = useToast();

  // Asks the "server" whether the name is free: 600 ms, as over a network.
  async function nameFree(value: unknown): Promise<string | undefined> {
    checking.value = true;
    await new Promise((done) => setTimeout(done, 600));
    checking.value = false;

    return TAKEN.includes(String(value))
      ? `“${String(value)}” is taken. Try another name.`
      : undefined;
  }

  const rules: FormRules<typeof model> = {
    bucket: [
      { required: true, message: 'Give the bucket a name.' },
      { min: 3, max: 63 },
      {
        pattern: /^[a-z0-9][a-z0-9-]*[a-z0-9]$/,
        message:
          'Use lowercase letters, digits and hyphens. The name cannot start or end with a hyphen.',
      },
      { validator: nameFree },
    ],
    region: { required: true, message: 'Choose where the data lives.' },
    quota: { required: true, min: 1, max: 10000 },
  };

  async function save(): Promise<void> {
    saving.value = true;
    await new Promise((done) => setTimeout(done, 800));
    saving.value = false;
    toast.success({
      title: 'Bucket created',
      description: `${model.bucket}, ${model.quota} GB`,
    });
  }
</script>

<template>
  <CForm
    class="form-bucket"
    :model="model"
    :rules="rules"
    :disabled="saving"
    @submit="save"
  >
    <CField
      name="bucket"
      label="Bucket name"
      hint="Use 3 to 63 lowercase letters, digits and hyphens. Try “logs” to see a name that is taken."
    >
      <CInput
        v-model="model.bucket"
        placeholder="invoices-2026"
        autocomplete="off"
        spellcheck="false"
        :loading="checking"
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

    <CField
      name="quota"
      label="Quota"
      hint="In GB, up to 10,000."
    >
      <CInputNumber
        v-model="model.quota"
        :min="1"
        :max="10000"
      >
        <template #suffix>GB</template>
      </CInputNumber>
    </CField>

    <template #actions>
      <CButton type="reset">Reset</CButton>
      <CButton
        type="submit"
        variant="solid"
        :loading="saving"
        >Create bucket</CButton
      >
    </template>
  </CForm>
</template>

<style scoped>
  .form-bucket {
    width: min(360px, 100%);
  }
</style>
