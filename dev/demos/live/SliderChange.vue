<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider, CText } from '../../../src';

  const ratio = ref(1.5);
  const moves = ref(0);
  const saved = ref<number[]>([]);

  // `update:modelValue` fires on every move during a drag. `change` fires
  // once, when the user lets go of the thumb or moves it with a key, so save
  // the value on `change`. The value is a number, the same as `v-model`.
  function save(value: number): void {
    saved.value = [value, ...saved.value].slice(0, 3);
  }
</script>

<template>
  <div class="slider-change">
    <CField
      :label="`Replication ratio · ${ratio.toFixed(1)}×`"
      hint="The step is 0.1. Drag the thumb and let go: there are many moves, but only one save."
    >
      <CSlider
        v-model="ratio"
        :min="1"
        :max="3"
        :step="0.1"
        :format="(value) => `${value.toFixed(1)}×`"
        @update:model-value="moves += 1"
        @change="save"
      />
    </CField>

    <CText
      class="slider-change__log"
      tag="p"
      size="xs"
      tone="muted"
    >
      Moves: {{ moves }} · Saved:
      {{
        saved.length
          ? saved.map((v) => `${v.toFixed(1)}×`).join(', ')
          : 'nothing yet'
      }}
    </CText>
  </div>
</template>

<style scoped>
  .slider-change {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: min(460px, 100%);
  }

  .slider-change__log {
    font-variant-numeric: tabular-nums;
  }
</style>
