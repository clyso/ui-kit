<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CInput } from '../../../src';

  const STATES = [
    { key: 'hint', label: 'Hint', hint: true, error: undefined },
    {
      key: 'same',
      label: 'Error, as tall as the hint',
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
    { key: 'none', label: 'Nothing', hint: false, error: undefined },
    {
      key: 'bare',
      label: 'Error, no hint',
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
    <div
      class="field-states__switch"
      role="group"
      aria-label="Message"
    >
      <CButton
        v-for="each in STATES"
        :key="each.key"
        size="sm"
        :variant="each.key === current ? 'primary' : 'secondary'"
        :aria-pressed="each.key === current"
        @click="current = each.key"
      >
        {{ each.label }}
      </CButton>
    </div>

    <div class="field-states__form">
      <CField
        label="Cluster name"
        :hint="state.hint ? 'Lowercase, hyphens, max 63 chars.' : undefined"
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

  .field-states__switch {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .field-states__form {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(320px, 100%);
  }
</style>
