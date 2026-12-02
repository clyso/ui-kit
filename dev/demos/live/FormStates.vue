<script setup lang="ts">
  import { reactive, ref } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CInput,
    CInputNumber,
    CSegmented,
    CSelect,
  } from '../../../src';
  import { CITIES } from '../select-data';

  const state = ref<'edit' | 'readonly' | 'disabled'>('readonly');
  const model = reactive({
    bucket: 'invoices-2026',
    region: 'frankfurt',
    quota: 500 as number | null,
  });
</script>

<template>
  <div class="form-states">
    <CSegmented
      block
      v-model="state"
      aria-label="State of the form"
      :options="[
        { value: 'edit', label: 'Editable' },
        { value: 'readonly', label: 'Read-only' },
        { value: 'disabled', label: 'Disabled' },
      ]"
    />

    <CForm
      :model="model"
      :readonly="state === 'readonly'"
      :disabled="state === 'disabled'"
    >
      <CField
        name="bucket"
        label="Bucket name"
      >
        <CInput v-model="model.bucket" />
      </CField>

      <CField
        name="region"
        label="Data location"
      >
        <CSelect
          v-model="model.region"
          :options="CITIES"
        />
      </CField>

      <CField
        name="quota"
        label="Quota"
      >
        <CInputNumber v-model="model.quota">
          <template #suffix>GB</template>
        </CInputNumber>
      </CField>

      <template #actions>
        <CButton
          type="submit"
          variant="solid"
          >Save</CButton
        >
      </template>
    </CForm>
  </div>
</template>

<style scoped>
  .form-states {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(360px, 100%);
  }
</style>
