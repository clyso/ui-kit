<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CField, CInput, CRadio, CRadioGroup } from '../../../src';

  const STATES = [
    { key: 'hint', label: 'Hint', hint: true, error: undefined },
    {
      key: 'same',
      label: 'Error as tall as the hint',
      hint: true,
      error: 'Name is already taken in this region.',
    },
    {
      key: 'long',
      label: 'Longer error',
      hint: true,
      error:
        'Retention cannot be shorter than the 14-day compliance floor set on this tenant, and the floor is inherited from the parent organization.',
    },
    { key: 'none', label: 'No message', hint: false, error: undefined },
    {
      key: 'bare',
      label: 'Error without a hint',
      hint: false,
      error: 'Name is already taken in this region.',
    },
  ] as const;

  const current = ref<(typeof STATES)[number]['key']>('hint');
  const state = computed(
    () => STATES.find((each) => each.key === current.value) ?? STATES[0],
  );
  const name = ref('mcb-prod');
</script>

<template>
  <div class="field-states">
    <CRadioGroup
      v-model="current"
      row
      aria-label="Message"
    >
      <CRadio
        v-for="each in STATES"
        :key="each.key"
        :value="each.key"
      >
        {{ each.label }}
      </CRadio>
    </CRadioGroup>

    <div class="field-states__form">
      <CField
        label="Cluster name"
        :hint="
          state.hint
            ? 'Use lowercase letters, digits and hyphens, up to 63 characters.'
            : undefined
        "
        :error="state.error"
      >
        <CInput v-model="name" />
      </CField>

      <CField label="Region">
        <CInput model-value="eu-central-1" />
      </CField>
    </div>
  </div>
</template>

<style scoped>
  .field-states {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: 100%;
  }

  .field-states__form {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(320px, 100%);
  }
</style>
