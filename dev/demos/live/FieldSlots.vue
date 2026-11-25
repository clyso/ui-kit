<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CField, CInput } from '../../../src';

  const quota = ref('512');
  const retention = ref('');
</script>

<template>
  <div class="field-slots">
    <CField>
      <template #label>
        Bucket quota <span class="field-slots__unit">GB</span>
      </template>

      <CInput v-model="quota" />

      <template #hint>
        Set to <code>0</code> for no limit. See
        <CButton
          variant="link-accent"
          href="/CField"
          >how quotas are counted</CButton
        >.
      </template>
    </CField>

    <CField required>
      <template #label>
        Retention window <span class="field-slots__unit">days</span>
      </template>

      <CInput
        v-model="retention"
        placeholder="30"
      />

      <template #hint>
        Days before an object can be deleted; at least <code>14</code> on this
        tenant.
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
    font-weight: 400;
    color: var(--fg-3);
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
