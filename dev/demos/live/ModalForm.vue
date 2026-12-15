<script setup lang="ts">
  import { reactive, ref, useId } from 'vue';
  import {
    CButton,
    CField,
    CForm,
    CInput,
    CModal,
    useToast,
    type FormRules,
  } from '../../../src';

  const toast = useToast();
  const show = ref(false);
  const saving = ref(false);
  const current = ref('invoices-2026');
  // The footer is outside the form, so its submit button points to the form
  // by this id.
  const formId = useId();

  const model = reactive({ name: '' });

  const rules: FormRules<typeof model> = {
    name: [
      { required: true, message: 'Give the bucket a name.' },
      {
        pattern: /^[a-z0-9-]+$/,
        message: 'Use only lowercase letters, digits and hyphens.',
      },
    ],
  };

  // Each time the modal opens, the form starts again with the current name.
  function rename(): void {
    model.name = current.value;
    show.value = true;
  }

  // Runs only when every check passes. The footer's button and the Enter key
  // both submit the form.
  async function save(): Promise<void> {
    saving.value = true;
    await new Promise((done) => setTimeout(done, 800));
    saving.value = false;
    show.value = false;
    toast.success(`Renamed to ${model.name}`);
    current.value = model.name;
  }
</script>

<template>
  <CButton
    icon="edit"
    @click="rename"
    >Rename {{ current }}</CButton
  >

  <CModal
    v-model:show="show"
    eyebrow="Bucket"
    :title="`Rename ${current}`"
    :persistent="saving"
  >
    <CForm
      :id="formId"
      :model="model"
      :rules="rules"
      :disabled="saving"
      @submit="save"
    >
      <CField
        name="name"
        label="New name"
        hint="Links to the old name stop working."
      >
        <CInput
          v-model="model.name"
          autocomplete="off"
          spellcheck="false"
          autofocus
        />
      </CField>
    </CForm>
    <template #footer>
      <CButton
        :disabled="saving"
        @click="show = false"
        >Cancel</CButton
      >
      <CButton
        type="submit"
        :form="formId"
        variant="solid"
        :loading="saving"
        >Rename</CButton
      >
    </template>
  </CModal>
</template>
