<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CPopover, CSegmented, CSwitch } from '../../../src';

  const rows = ref<'compact' | 'cozy'>('cozy');
  const offline = ref(true);
</script>

<template>
  <CPopover
    :width="260"
    placement="bottom-start"
  >
    <CButton icon="settings">Display</CButton>
    <template #content>
      <div class="display">
        <CSegmented
          v-model="rows"
          aria-label="Rows"
          size="sm"
          block
          :options="[
            { value: 'compact', label: 'Compact' },
            { value: 'cozy', label: 'Cozy' },
          ]"
        />
        <CSwitch v-model="offline">Show offline clusters</CSwitch>
      </div>
    </template>
  </CPopover>
</template>

<style scoped>
  .display {
    display: grid;
    gap: var(--space-3);
  }
</style>
