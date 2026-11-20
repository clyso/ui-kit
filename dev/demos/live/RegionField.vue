<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CForm,
    CField,
    CSelect,
    type SelectValue,
  } from '../../../src';
  import { CITIES } from '../select-data';

  const model = reactive({ city: null as SelectValue | null });

  const rules = {
    city: { required: true, message: 'Choose where the data lives.' },
  };
</script>

<template>
  <CForm
    class="region-field"
    :model="model"
    :rules="rules"
  >
    <CField
      name="city"
      label="Data location"
      hint="The bucket’s data stays in this city."
    >
      <CSelect
        v-model="model.city"
        :options="CITIES"
        placeholder="Choose a city"
      />
    </CField>

    <template #actions>
      <CButton type="submit">Create bucket</CButton>
    </template>
  </CForm>
</template>

<style scoped>
  .region-field {
    width: min(320px, 100%);
  }
</style>
