<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CSelect, type SelectValue } from '../../../src';
  import { CITIES } from '../select-data';

  const city = ref<SelectValue | null>(null);
  const tried = ref(false);

  const error = computed(() =>
    tried.value && city.value === null
      ? 'Choose where the data lives.'
      : undefined,
  );
</script>

<template>
  <form
    class="region-field"
    @submit.prevent="tried = true"
  >
    <CField
      label="Data location"
      hint="The bucket’s data stays in this city."
      :error="error"
      required
    >
      <CSelect
        v-model="city"
        :options="CITIES"
        placeholder="Choose a city"
      />
    </CField>

    <CButton type="submit">Create bucket</CButton>
  </form>
</template>

<style scoped>
  .region-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    align-items: flex-start;
    width: min(320px, 100%);
  }

  .region-field > :first-child {
    align-self: stretch;
  }
</style>
