<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { CField, CInput } from '../../../src';

  const name = ref('');
  const touched = ref(false);

  const problem = computed(() => {
    if (name.value === '') {
      return 'Give the cluster a name.';
    }

    return /^[a-z0-9-]+$/.test(name.value)
      ? undefined
      : 'Use only lowercase letters, digits and hyphens.';
  });

  // Shown from the first blur on, then kept up to date as the user fixes it.
  const shownError = computed(() =>
    touched.value ? problem.value : undefined,
  );
</script>

<template>
  <div class="field-validation">
    <CField
      label="Cluster name"
      hint="Use lowercase letters, digits and hyphens, up to 63 characters."
      :error="shownError"
      required
    >
      <CInput
        v-model="name"
        placeholder="prod-eu-central-1"
        @blur="touched = true"
      />
    </CField>
  </div>
</template>

<style scoped>
  .field-validation {
    width: min(320px, 100%);
  }
</style>
