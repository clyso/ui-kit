<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CInput,
    CSegmented,
    type FormExpose,
    type FormValidateOn,
  } from '../../../src';

  const validateOn = ref<FormValidateOn>('submit');
  const form = ref<FormExpose | null>(null);
  const model = reactive({ cluster: '', endpoint: '' });

  const rules = {
    cluster: [
      { required: true },
      {
        pattern: /^[a-z0-9-]+$/,
        message: 'Use only lowercase letters, digits and hyphens.',
      },
    ],
    endpoint: [
      { required: true },
      {
        pattern: /^https:\/\//,
        message: 'The endpoint must start with https://',
      },
    ],
  };

  // Each way starts from a clean form.
  function pick(value: FormValidateOn): void {
    validateOn.value = value;
    form.value?.reset();
  }
</script>

<template>
  <div class="form-timing">
    <CSegmented
      block
      :model-value="validateOn"
      aria-label="When the checks start"
      :options="[
        { value: 'submit', label: 'On submit' },
        { value: 'blur', label: 'On blur' },
        { value: 'change', label: 'On change' },
      ]"
      @update:model-value="pick"
    />

    <CForm
      ref="form"
      :model="model"
      :rules="rules"
      :validate-on="validateOn"
    >
      <CField
        name="cluster"
        label="Cluster name"
      >
        <CInput
          v-model="model.cluster"
          placeholder="prod-eu-central-1"
        />
      </CField>

      <CField
        name="endpoint"
        label="Endpoint"
      >
        <CInput
          v-model="model.endpoint"
          placeholder="https://rgw.example.io"
        />
      </CField>

      <template #actions>
        <CButton @click="form?.clearValidate()">Clear messages</CButton>
        <CButton
          type="submit"
          variant="solid"
          >Add cluster</CButton
        >
      </template>
    </CForm>
  </div>
</template>

<style scoped>
  .form-timing {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(360px, 100%);
  }
</style>
