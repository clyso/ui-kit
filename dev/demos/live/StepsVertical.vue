<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CField, CInput, CSegmented, CSteps } from '../../../src';

  // Vertical: the steps down the side, the open step's content beside them.
  // A narrow box puts the content under the steps.
  const current = ref(0);
  const name = ref('');
  const access = ref('read');

  const STEPS = [
    { title: 'Account', description: 'Who it is for' },
    { title: 'Access', description: 'What it may do' },
    { title: 'Keys', description: 'Its access key and secret' },
  ];
  const ACCESS = [
    { value: 'read', label: 'Read' },
    { value: 'write', label: 'Read and write' },
  ];
</script>

<template>
  <div class="steps-vertical">
    <CSteps
      v-model:current="current"
      :steps="STEPS"
      label="New S3 user"
      vertical
    />

    <section class="steps-vertical__panel">
      <CField
        v-if="current === 0"
        label="User name"
      >
        <CInput
          v-model="name"
          placeholder="backup-writer"
        />
      </CField>
      <CField
        v-else-if="current === 1"
        class="steps-vertical__field"
        label="Access"
      >
        <CSegmented
          v-model="access"
          :options="ACCESS"
        />
      </CField>
      <p
        v-else
        class="steps-vertical__done"
      >
        <template v-if="current === 3">
          {{ name || 'backup-writer' }} can sign in now.
        </template>
        <template v-else>
          Keys for {{ name || 'backup-writer' }} ({{
            access === 'read' ? 'read' : 'read and write'
          }}) are made when you finish.
        </template>
      </p>

      <div class="steps-vertical__actions">
        <CButton
          v-if="current === 3"
          @click="current = 0"
          >Add another</CButton
        >
        <template v-else>
          <CButton
            :disabled="current === 0"
            @click="current -= 1"
            >Back</CButton
          >
          <CButton
            variant="primary"
            @click="current += 1"
            >{{ current === 2 ? 'Finish' : 'Next' }}</CButton
          >
        </template>
      </div>
    </section>
  </div>
</template>

<style scoped>
  .steps-vertical {
    display: grid;
    grid-template-columns: minmax(180px, 220px) minmax(0, 1fr);
    gap: var(--space-6);
    width: 100%;
    container-type: inline-size;
  }

  .steps-vertical__panel {
    display: grid;
    align-content: start;
    gap: var(--space-5);
    padding: var(--space-5);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .steps-vertical__field {
    justify-self: start;
  }

  .steps-vertical__done {
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .steps-vertical__actions {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
  }

  @media (max-width: 640px) {
    .steps-vertical {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
