<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CDateTimePicker } from '../../../src';

  const start = ref<string | null>(null);
  const tried = ref(false);

  const today = new Date().toISOString().slice(0, 10);

  const error = computed(() =>
    tried.value && start.value === null
      ? 'Pick when the window opens.'
      : undefined,
  );
</script>

<template>
  <form
    class="date-maintenance"
    @submit.prevent="tried = true"
  >
    <CField
      label="Maintenance window opens (UTC)"
      hint="From today on, never on a weekend."
      :error="error"
      required
    >
      <CDateTimePicker
        v-model="start"
        type="datetime"
        :min="`${today}T00:00`"
        :disabled-date="
          (day: string) => [0, 6].includes(new Date(day).getUTCDay())
        "
      />
    </CField>

    <CButton type="submit">Schedule</CButton>
    <span class="date-maintenance__value">v-model: {{ start ?? 'null' }}</span>
  </form>
</template>

<style scoped>
  .date-maintenance {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    align-items: flex-start;
    width: min(320px, 100%);
  }

  .date-maintenance > :first-child {
    align-self: stretch;
  }

  .date-maintenance__value {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
