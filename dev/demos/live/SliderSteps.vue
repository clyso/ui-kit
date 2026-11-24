<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const retries = ref(3);
  const scrub = ref<[number, number]>([1, 5]);

  // One way to read an hour, for the marks, the label and a screen reader.
  const hour = (h: number): string => `${String(h).padStart(2, '0')}:00`;
  const hours = Object.fromEntries([0, 6, 12, 18, 24].map((h) => [h, hour(h)]));
</script>

<template>
  <div class="slider-steps">
    <CField
      :label="`Retry budget · ${retries}`"
      hint="A tick per step: the step is the slider's, so a tick cannot disagree with it."
    >
      <CSlider
        v-model="retries"
        :max="10"
        ticks
      />
    </CField>

    <CField
      :label="`Scrub window, Frankfurt · ${hour(scrub[0])}–${hour(scrub[1])}`"
      hint="Marks name the values that matter instead of the two ends."
    >
      <CSlider
        v-model="scrub"
        range
        :max="24"
        :marks="hours"
        :format="hour"
      />
    </CField>
  </div>
</template>

<style scoped>
  .slider-steps {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(460px, 100%);
  }
</style>
