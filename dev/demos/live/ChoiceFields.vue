<script setup lang="ts">
  import { reactive } from 'vue';
  import {
    CButton,
    CCheckbox,
    CForm,
    CField,
    CRadio,
    CRadioGroup,
    CSwitch,
    type ChoiceValue,
    type FormRules,
  } from '../../../src';

  const model = reactive({
    mode: 'sync' as ChoiceValue | null,
    confirmed: false,
    versioning: true,
  });

  const rules: FormRules = {
    mode: {
      required: true,
      validator: (value) =>
        value === 'sync'
          ? 'Sync is unavailable between these two zones.'
          : undefined,
    },
    confirmed: {
      validator: (value) =>
        value ? undefined : 'You must confirm before the migration can start.',
    },
  };
</script>

<template>
  <CForm
    class="choice-fields"
    :model="model"
    :rules="rules"
  >
    <CField
      name="mode"
      label="Replication mode"
      hint="Async is safe across regions. Sync needs under 5 ms between zones."
    >
      <CRadioGroup
        v-model="model.mode"
        row
      >
        <CRadio value="async">Async</CRadio>
        <CRadio value="sync">Sync</CRadio>
        <CRadio value="manual">Manual</CRadio>
      </CRadioGroup>
    </CField>

    <CField
      name="confirmed"
      hint="The source zone is removed once the cutover completes."
    >
      <CCheckbox v-model="model.confirmed">
        I understand this deletes the source zone
      </CCheckbox>
    </CField>

    <CField hint="This takes effect at once, without Save.">
      <CSwitch v-model="model.versioning"
        >Keep previous object versions</CSwitch
      >
    </CField>

    <template #actions>
      <CButton
        type="submit"
        variant="solid"
      >
        Start migration
      </CButton>
    </template>
  </CForm>
</template>

<style scoped>
  .choice-fields {
    width: min(420px, 100%);
  }
</style>
