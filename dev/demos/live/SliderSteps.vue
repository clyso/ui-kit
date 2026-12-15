<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const retries = ref(3);
  const scrub = ref<[number, number]>([1, 5]);

  // One format for an hour, used by the marks, the label and screen readers.
  const hour = (h: number): string => `${String(h).padStart(2, '0')}:00`;
  const hours = Object.fromEntries([0, 6, 12, 18, 24].map((h) => [h, hour(h)]));
</script>

<template>
  <div class="slider-steps">
    <CField
      :label="`Retry budget · ${retries}`"
      hint="A tick marks every step. The ticks come from the slider's own step, so they always match it."
    >
      <CSlider
        v-model="retries"
        :max="10"
        ticks
      />
    </CField>

    <CField
      :label="`Scrub window, Frankfurt · ${hour(scrub[0])}–${hour(scrub[1])}`"
      hint="Marks label the values that matter. They replace the min and max labels at the two ends."
    >
      <CSlider
        v-model="scrub"
        range
        :max="24"
        :marks="hours"
        :format="hour"
        show-tooltip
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
