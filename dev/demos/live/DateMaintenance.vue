<script setup lang="ts">
  import { reactive } from 'vue';
  import { CButton, CDateTimePicker, CForm, CField, CText } from '../../../src';

  const model = reactive({ start: null as string | null });

  const rules = {
    start: { required: true, message: 'Pick when the window opens.' },
  };

  const today = new Date().toISOString().slice(0, 10);
</script>

<template>
  <CForm
    class="date-maintenance"
    :model="model"
    :rules="rules"
  >
    <CField
      name="start"
      label="Maintenance window opens (UTC)"
      hint="Pick today or a later day. Weekends cannot be picked."
    >
      <CDateTimePicker
        v-model="model.start"
        type="datetime"
        :min="`${today}T00:00Z`"
        :disabled-date="
          (day: string) => [0, 6].includes(new Date(day).getUTCDay())
        "
      />
    </CField>

    <template #actions>
      <CText
        class="date-maintenance__value"
        mono
        tone="muted"
        >v-model: {{ model.start ?? 'null' }}</CText
      >
      <CButton type="submit">Schedule</CButton>
    </template>
  </CForm>
</template>

<style scoped>
  .date-maintenance {
    width: min(320px, 100%);
  }

  .date-maintenance__value {
    align-self: center;
    margin-right: auto;
  }
</style>
