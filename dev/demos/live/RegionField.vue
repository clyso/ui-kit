<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CSelect, type SelectValue } from '../../../src';
  import { REGIONS } from '../regions';

  const region = ref<SelectValue | null>(null);
  const tried = ref(false);

  const error = computed(() =>
    tried.value && region.value === null
      ? 'Pick a region before continuing.'
      : undefined,
  );
</script>

<template>
  <form
    class="region-field"
    @submit.prevent="tried = true"
  >
    <CField
      label="Primary region"
      hint="Where the bucket’s primary copy lives."
      :error="error"
      required
    >
      <CSelect
        v-model="region"
        :options="REGIONS"
        placeholder="Select a region"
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
