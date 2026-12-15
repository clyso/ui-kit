<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CField, CSegmented, CSteps, CText } from '../../../src';

  // A wizard. The steps are on top, the content of the open step is under
  // them, and Back and Next are at the bottom. Each finished step shows what
  // was chosen in it.
  const current = ref(0);
  const reached = ref(0);
  const started = ref(false);

  const region = ref('frankfurt');
  const scope = ref('all');
  const naming = ref('same');

  const REGIONS = [
    { value: 'frankfurt', label: 'Frankfurt' },
    { value: 'stockholm', label: 'Stockholm' },
    { value: 'vienna', label: 'Vienna' },
  ];
  const SCOPES = [
    { value: 'all', label: 'All 1,847 buckets' },
    { value: 'photos', label: 'photos-* only' },
  ];
  const NAMINGS = [
    { value: 'same', label: 'Same names' },
    { value: 'prefix', label: 'Prefix mig-' },
  ];

  const labelOf = (
    options: { value: string; label: string }[],
    value: string,
  ) => options.find((option) => option.value === value)?.label ?? '';

  const chosen = computed(() => [
    labelOf(REGIONS, region.value),
    labelOf(SCOPES, scope.value),
    labelOf(NAMINGS, naming.value),
  ]);

  const steps = computed(() =>
    [
      { title: 'Source', description: 'Where the buckets are' },
      { title: 'Buckets', description: 'Which of them move' },
      { title: 'Target', description: 'How they are named there' },
      { title: 'Review', description: 'The plan, before it runs' },
    ].map((step, index) => ({ ...step, disabled: index > reached.value })),
  );

  function next(): void {
    current.value += 1;
    reached.value = Math.max(reached.value, current.value);
  }
</script>

<template>
  <div class="steps-wizard">
    <CSteps
      v-model="current"
      :items="steps"
      aria-label="Migration"
      clickable
    >
      <!-- A finished step shows what was chosen in it. -->
      <template #description="{ step, index, state }">
        {{
          state === 'done' && chosen[index] ? chosen[index] : step.description
        }}
      </template>
    </CSteps>

    <section class="steps-wizard__panel">
      <CField
        v-if="current === 0"
        class="steps-wizard__field"
        label="Source region"
      >
        <CSegmented
          v-model="region"
          :options="REGIONS"
        />
      </CField>
      <CField
        v-else-if="current === 1"
        class="steps-wizard__field"
        label="Buckets to move"
      >
        <CSegmented
          v-model="scope"
          :options="SCOPES"
        />
      </CField>
      <CField
        v-else-if="current === 2"
        class="steps-wizard__field"
        label="Names on the target"
      >
        <CSegmented
          v-model="naming"
          :options="NAMINGS"
        />
      </CField>
      <CText
        v-else
        tag="p"
        tone="strong"
      >
        <template v-if="started">The migration is running.</template>
        <template v-else>
          From {{ chosen[0] }}: {{ chosen[1] }}, {{ chosen[2].toLowerCase() }}.
        </template>
      </CText>

      <div class="steps-wizard__actions">
        <CButton
          :disabled="current === 0 || started"
          @click="current -= 1"
          >Back</CButton
        >
        <CButton
          v-if="current < 3"
          variant="solid"
          @click="next"
          >Next</CButton
        >
        <CButton
          v-else
          variant="solid"
          :disabled="started"
          @click="started = true"
          >Start migration</CButton
        >
      </div>
    </section>
  </div>
</template>

<style scoped>
  .steps-wizard {
    display: grid;
    gap: var(--space-5);
    width: 100%;
  }

  .steps-wizard__panel {
    display: grid;
    gap: var(--space-5);
    padding: var(--space-5);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  /* The choice as wide as its options, not the panel. */
  .steps-wizard__field {
    justify-self: start;
  }

  .steps-wizard__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
