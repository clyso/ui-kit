<script setup lang="ts">
  import { computed, ref, useAttrs, watch } from 'vue';
  import { CButton, CKbd, CShortcutOverlay } from '../../../src';
  import { SHORTCUTS } from '../shortcut-data';

  // The playground's props go to the overlay; the scene holds it open or
  // shut, so the button and the key both work.
  defineOptions({ inheritAttrs: false });

  const attrs = useAttrs();
  const show = ref(Boolean(attrs.show));

  watch(
    () => attrs.show,
    (value) => {
      show.value = Boolean(value);
    },
  );

  // Opened by the button or the key, the playground's `show` follows.
  watch(show, (value) => {
    (attrs['onUpdate:show'] as ((open: boolean) => void) | undefined)?.(value);
  });

  const props = computed(() => {
    const {
      show: _show,
      'onUpdate:show': _update,
      groups: _groups,
      text: _text,
      ...rest
    } = attrs;

    return rest;
  });
</script>

<template>
  <div class="shortcut-scene">
    <CButton
      icon="help-circle"
      @click="show = true"
      >Show shortcuts</CButton
    >
    <span class="shortcut-scene__hint">or press <CKbd keys="?" /></span>
    <CShortcutOverlay
      v-model:show="show"
      v-bind="props"
      :groups="SHORTCUTS"
    />
  </div>
</template>

<style scoped>
  .shortcut-scene {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }

  .shortcut-scene__hint {
    font-size: var(--fs-sm);
    color: var(--fg-3);
  }
</style>
