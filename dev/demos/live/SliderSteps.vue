<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const retries = ref(3);
  const scrub = ref<[number, number]>([1, 5]);

  const hours: Record<number, string> = {
    0: '00:00',
    6: '06:00',
    12: '12:00',
    18: '18:00',
    24: '24:00',
  };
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
      :label="`Scrub window, Frankfurt · ${hours[scrub[0]] ?? `${scrub[0]}:00`}–${hours[scrub[1]] ?? `${scrub[1]}:00`}`"
      hint="Marks name the values that matter instead of the two ends."
    >
      <CSlider
        v-model="scrub"
        range
        :max="24"
        :marks="hours"
        :format="(h) => `${h}:00`"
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
