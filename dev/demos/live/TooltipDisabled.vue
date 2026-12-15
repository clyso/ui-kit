<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CSwitch, CTooltip } from '../../../src';

  // When the buttons show their labels, the tooltip would only repeat them,
  // so it is turned off.
  const labels = ref(false);
</script>

<template>
  <div class="tooltip-disabled">
    <CSwitch
      v-model="labels"
      aria-label="Show labels"
    />
    <div class="tooltip-disabled__row">
      <CTooltip
        v-for="action in [
          { icon: 'copy', label: 'Copy link' },
          { icon: 'edit', label: 'Rename' },
        ] as const"
        :key="action.label"
        :disabled="labels"
        :content="action.label"
      >
        <CButton
          v-if="labels"
          variant="ghost"
          :icon="action.icon"
          >{{ action.label }}</CButton
        >
        <CButton
          v-else
          variant="ghost"
          :icon="action.icon"
          :label="action.label"
        />
      </CTooltip>
    </div>
  </div>
</template>

<style scoped>
  .tooltip-disabled {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-5);
    align-items: center;
  }

  .tooltip-disabled__row {
    display: flex;
    gap: var(--space-1);
  }
</style>
