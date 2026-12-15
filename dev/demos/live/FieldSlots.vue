<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CField, CHelpTip, CInput, CText } from '../../../src';

  const quota = ref('512');
  const retention = ref('');
</script>

<template>
  <div class="field-slots">
    <CField>
      <template #label>
        Bucket quota
        <CText
          class="field-slots__unit"
          size="sm"
          tone="muted"
          >GB</CText
        >
      </template>

      <CInput v-model="quota" />

      <template #hint>
        Set to <code>0</code> for no limit. See
        <CButton
          variant="link"
          color="primary"
          href="CField"
          >how quotas are counted</CButton
        >.
      </template>
    </CField>

    <CField required>
      <template #label>
        Retention window
        <CText
          class="field-slots__unit"
          size="sm"
          tone="muted"
          >days</CText
        >
      </template>
      <template #label-after>
        <CHelpTip
          aria-label="Help: retention window"
          content="How long a deleted object can still be restored."
        />
      </template>

      <CInput
        v-model="retention"
        placeholder="30"
      />

      <template #hint>
        The number of days before an object can be deleted. On this tenant it
        must be at least <code>14</code>.
      </template>
    </CField>
  </div>
</template>

<style scoped>
  .field-slots {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(320px, 100%);
  }

  .field-slots__unit {
    margin-left: var(--space-1);
  }

  .field-slots code {
    padding: 0 3px;
    font-family: var(--font-mono);
    background: var(--bg-deep);
    border-radius: var(--radius-sm);
  }

  .field-slots a {
    font-weight: 600;
    color: inherit;
    text-decoration: none;
  }
</style>
