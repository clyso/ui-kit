<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CSlider } from '../../../src';

  const ratio = ref(1.5);
  const moves = ref(0);
  const saved = ref<number[]>([]);

  // `update:modelValue` comes on every move of a drag; `change` once, when
  // the thumb is let go or a key moved it: the one to save.
  function save(value: number | [number, number]): void {
    saved.value = [value as number, ...saved.value].slice(0, 3);
  }
</script>

<template>
  <div class="slider-change">
    <CField
      :label="`Replication ratio · ${ratio.toFixed(1)}×`"
      hint="Steps of 0.1. Drag and let go: the moves are many, the saves one."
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

    <p class="slider-change__log">
      Moves: {{ moves }} · Saved:
      {{
        saved.length
          ? saved.map((v) => `${v.toFixed(1)}×`).join(', ')
          : 'nothing yet'
      }}
    </p>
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
    margin: 0;
    font-size: var(--d-text-meta);
    font-variant-numeric: tabular-nums;
    color: var(--fg-3);
  }
</style>
