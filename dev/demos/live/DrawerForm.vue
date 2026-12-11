<script setup lang="ts">
  import { computed, reactive, ref, useId } from 'vue';
  import {
    CButton,
    CCopyAs,
    CDrawer,
    CField,
    CForm,
    CInput,
    CInputNumber,
    CSelect,
    useToast,
    type CopyFormat,
    type FormRules,
  } from '../../../src';

  const toast = useToast();
  const open = ref(false);
  const saving = ref(false);
  // The footer is outside the form: its Submit names the form by this id.
  const formId = useId();
  const REGIONS = [
    { value: 'frankfurt', label: 'Frankfurt' },
    { value: 'stockholm', label: 'Stockholm' },
  ];

  const model = reactive({
    name: '',
    region: 'frankfurt' as string | null,
    quota: 500 as number | null,
  });

  const rules: FormRules<typeof model> = {
    name: [
      { required: true, message: 'Give the bucket a name.' },
      {
        pattern: /^[a-z0-9-]+$/,
        message: 'Lowercase letters, digits and hyphens.',
      },
    ],
    region: { required: true },
    quota: { required: true, min: 1, max: 10000 },
  };

  // The same creation for a runbook, filled in with the form's values.
  const formats = computed<CopyFormat[]>(() => [
    {
      key: 'chorusctl',
      label: 'chorusctl',
      description: 'for a runbook',
      code: `chorusctl bucket create ${model.name || 'NAME'} --region ${model.region} --quota ${model.quota}GB`,
    },
    {
      key: 'curl',
      label: 'curl',
      description: 'the API call',
      code: `curl -X POST https://chorus.example/api/v1/buckets \\
  -H "Authorization: Bearer $CHORUS_TOKEN" \\
  -d '{"name":"${model.name}","region":"${model.region}","quotaGb":${model.quota}}'`,
    },
  ]);

  // The form is drawn anew each time the drawer opens: a new bucket starts
  // with no name and no messages.
  function start(): void {
    model.name = '';
    open.value = true;
  }

  // Comes only when every check passes, from the footer's button or Enter.
  async function create(): Promise<void> {
    saving.value = true;
    await new Promise((done) => setTimeout(done, 800));
    saving.value = false;
    open.value = false;
    toast.success(`Bucket ${model.name} created`);
  }
</script>

<template>
  <CButton
    icon="add"
    @click="start"
    >New bucket</CButton
  >

  <CDrawer
    v-model:show="open"
    eyebrow="Production"
    title="New bucket"
    :closable="false"
    :persistent="saving"
  >
    <CForm
      :id="formId"
      :model="model"
      :rules="rules"
      :disabled="saving"
      @submit="create"
    >
      <CField
        name="name"
        label="Name"
      >
        <CInput
          v-model="model.name"
          placeholder="photos-2027"
          autocomplete="off"
          spellcheck="false"
        />
      </CField>
      <CField
        name="region"
        label="Region"
      >
        <CSelect
          v-model="model.region"
          :options="REGIONS"
        />
      </CField>
      <CField
        name="quota"
        label="Quota"
      >
        <CInputNumber
          v-model="model.quota"
          :min="1"
          :max="10000"
        >
          <template #suffix>GB</template>
        </CInputNumber>
      </CField>
    </CForm>
    <template #footer>
      <CButton
        type="submit"
        :form="formId"
        variant="solid"
        :loading="saving"
        >Create bucket</CButton
      >
      <CCopyAs :formats="formats" />
      <CButton
        :disabled="saving"
        @click="open = false"
        >Cancel</CButton
      >
    </template>
  </CDrawer>
</template>
