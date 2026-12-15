<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const concurrency = ref(15);
  const share = ref(60);
  const band = ref<[number, number]>([20, 60]);
  const touch = ref(8);
</script>

<template>
  <div class="slider-states">
    <CField
      :label="`Concurrency · ${concurrency}`"
      :error="
        concurrency > 12
          ? 'A value above 12 uses up the gateway\'s connection pool.'
          : undefined
      "
    >
      <CSlider
        v-model="concurrency"
        :min="1"
        :max="15"
      />
    </CField>

    <CField label="Disabled">
      <CSlider
        v-model="share"
        disabled
      />
    </CField>

    <CField label="Disabled range">
      <CSlider
        v-model="band"
        range
        disabled
      />
    </CField>

    <CField :label="`Touch · ${touch}`">
      <CSlider
        v-model="touch"
        :min="1"
        :max="15"
        size="touch"
      />
    </CField>
  </div>
</template>

<style scoped>
  .slider-states {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(460px, 100%);
  }
</style>
