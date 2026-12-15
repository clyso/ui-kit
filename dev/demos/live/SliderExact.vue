<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CInputNumber, CSlider } from '../../../src';

  const ttl = ref(2304);
</script>

<template>
  <CField
    class="slider-exact"
    label="Cache TTL, seconds"
    hint="Drag the slider for a rough value, or type an exact one. Both controls change the same value."
  >
    <CSlider
      v-model="ttl"
      :max="3600"
      :step="60"
    >
      <template #end>
        <CInputNumber
          v-model="ttl"
          :min="0"
          :max="3600"
          aria-label="Cache TTL in seconds, exact"
        />
      </template>
    </CSlider>
  </CField>
</template>

<style scoped>
  .slider-exact {
    width: min(460px, 100%);
  }
</style>
