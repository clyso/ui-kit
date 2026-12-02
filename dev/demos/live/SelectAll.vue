<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CCheckbox, CCheckboxGroup, type ChoiceValue } from '../../../src';

  const BUCKETS = ['logs-2026', 'backups', 'media', 'tmp'];
  const picked = ref<ChoiceValue[]>(['logs-2026', 'media']);

  const all = computed(() => picked.value.length === BUCKETS.length);
  const some = computed(() => picked.value.length > 0 && !all.value);

  function pickAll(on: boolean): void {
    picked.value = on ? [...BUCKETS] : [];
  }
</script>

<template>
  <div class="select-all">
    <CCheckbox
      :model-value="all"
      :indeterminate="some"
      @update:model-value="pickAll"
    >
      Buckets — {{ picked.length }} of {{ BUCKETS.length }}
    </CCheckbox>

    <CCheckboxGroup
      v-model="picked"
      class="select-all__list"
      aria-label="Buckets"
    >
      <CCheckbox
        v-for="bucket in BUCKETS"
        :key="bucket"
        :value="bucket"
      >
        {{ bucket }}
      </CCheckbox>
    </CCheckboxGroup>
  </div>
</template>

<style scoped>
  .select-all {
    display: flex;
    flex-direction: column;
    gap: var(--d-field-gap);
  }

  .select-all__list {
    padding-left: calc(var(--choice-size) + var(--choice-gap));
  }
</style>
