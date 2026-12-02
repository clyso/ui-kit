<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CButton, CProgress } from '../../../src';

  // The value moves with the buttons; at 100 the job is done.
  const percentage = ref(40);
  const done = computed(() => percentage.value >= 100);

  function step(by: number): void {
    percentage.value = Math.min(100, Math.max(0, percentage.value + by));
  }
</script>

<template>
  <div class="progress-dynamic">
    <CProgress
      label="Migrating Production → Backup"
      :percentage="percentage"
      :color="done ? 'success' : 'neutral'"
      :processing="!done && percentage > 0"
    />
    <div class="progress-dynamic__buttons">
      <CButton
        size="sm"
        icon="minus"
        label="Less"
        :disabled="percentage === 0"
        @click="step(-10)"
      />
      <CButton
        size="sm"
        icon="plus"
        label="More"
        :disabled="done"
        @click="step(10)"
      />
    </div>
  </div>
</template>

<style scoped>
  .progress-dynamic {
    display: grid;
    gap: var(--space-3);
    width: min(420px, 100%);
  }

  .progress-dynamic__buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
