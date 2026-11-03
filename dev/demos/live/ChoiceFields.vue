<script setup lang="ts">
  import { computed, ref } from 'vue';
  import {
    CButton,
    CCheckbox,
    CField,
    CRadio,
    CRadioGroup,
    CSwitch,
    type ChoiceValue,
  } from '../../../src';

  const mode = ref<ChoiceValue | null>('sync');
  const confirmed = ref(false);
  const versioning = ref(true);
  const tried = ref(false);

  const modeError = computed(() =>
    tried.value && mode.value === 'sync'
      ? 'Sync is unavailable between these two zones.'
      : undefined,
  );
  const confirmError = computed(() =>
    tried.value && !confirmed.value
      ? 'You must confirm before the migration can start.'
      : undefined,
  );
</script>

<template>
  <form
    class="choice-fields"
    @submit.prevent="tried = true"
  >
    <CField
      label="Replication mode"
      hint="Async is safe across regions. Sync needs under 5 ms between zones."
      :error="modeError"
      required
    >
      <CRadioGroup
        v-model="mode"
        row
      >
        <CRadio value="async">Async</CRadio>
        <CRadio value="sync">Sync</CRadio>
        <CRadio value="manual">Manual</CRadio>
      </CRadioGroup>
    </CField>

    <CField
      hint="The source zone is removed once the cutover completes."
      :error="confirmError"
    >
      <CCheckbox v-model="confirmed">
        I understand this deletes the source zone
      </CCheckbox>
    </CField>

    <CField hint="Takes effect immediately — no Save.">
      <CSwitch v-model="versioning">Keep previous object versions</CSwitch>
    </CField>

    <CButton
      type="submit"
      variant="primary"
    >
      Start migration
    </CButton>
  </form>
</template>

<style scoped>
  .choice-fields {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    align-items: flex-start;
    width: min(420px, 100%);
  }
</style>
