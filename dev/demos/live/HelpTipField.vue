<script setup lang="ts">
  import { ref } from 'vue';
  import { CField, CHelpTip, CInputNumber } from '../../../src';

  const pgs = ref(128);
</script>

<template>
  <!-- In `#label-after`, outside the <label>: inside it, "Help" would join
       the field's own name. -->
  <CField
    class="help-tip-field"
    label="Placement groups"
    hint="Use a power of two, such as 64, 128 or 256."
  >
    <template #label-after>
      <CHelpTip
        aria-label="Help: placement groups"
        content="Placement groups decide how the pool's data is split across the disks. More groups spread the data more evenly. You can raise the number later, but you cannot lower it."
      />
    </template>
    <CInputNumber v-model="pgs" />
  </CField>
</template>

<style scoped>
  .help-tip-field {
    width: min(320px, 100%);
  }
</style>
