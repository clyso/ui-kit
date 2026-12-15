<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const workers = ref(8);
  const band = ref<[number, number]>([2, 7]);
</script>

<template>
  <div class="slider-basic">
    <!-- The label shows the value. Without the number, the user cannot see
         what the slider has set. -->
    <CField :label="`Worker concurrency · ${workers}`">
      <CSlider
        v-model="workers"
        :min="1"
        :max="15"
      />
    </CField>

    <CField
      :label="`Object size band · ${band[0]}–${band[1]} MB`"
      hint="Two thumbs select a range. A thumb stops when it reaches the other one, so they never swap places."
    >
      <CSlider
        v-model="band"
        range
        :max="10"
        :format="(mb) => `${mb} MB`"
      />
    </CField>
  </div>
</template>

<style scoped>
  .slider-basic {
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
    width: min(460px, 100%);
  }
</style>
