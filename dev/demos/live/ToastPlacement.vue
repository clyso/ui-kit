<script setup lang="ts">
  import { onBeforeUnmount, ref, watch } from 'vue';
  import {
    CButton,
    CRadio,
    CRadioGroup,
    configureToasts,
    useToast,
    type ToastPlacement,
  } from '../../../src';

  // An app sets the placement once, in main.ts: configureToasts({ placement: 'bottom-right' }).
  const placement = ref<ToastPlacement>('top-right');
  const toast = useToast();
  let count = 0;

  watch(placement, (value) => configureToasts({ placement: value }));

  // Restore the default placement, so the playground's other pages are not
  // affected.
  onBeforeUnmount(() => configureToasts({ placement: 'top-right' }));

  function show(): void {
    count += 1;
    toast.success({
      title: `Bucket ${count} created`,
      description: 'Lifecycle rules apply from tonight.',
    });
  }
</script>

<template>
  <div class="toast-placement">
    <CRadioGroup
      v-model="placement"
      row
      aria-label="Where toasts appear"
    >
      <CRadio
        value="top-right"
        label="Top right"
      />
      <CRadio
        value="top"
        label="Top"
      />
      <CRadio
        value="top-left"
        label="Top left"
      />
      <CRadio
        value="bottom-right"
        label="Bottom right"
      />
      <CRadio
        value="bottom"
        label="Bottom"
      />
      <CRadio
        value="bottom-left"
        label="Bottom left"
      />
    </CRadioGroup>
    <div>
      <CButton @click="show">Show a toast</CButton>
    </div>
  </div>
</template>

<style scoped>
  .toast-placement {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
</style>
