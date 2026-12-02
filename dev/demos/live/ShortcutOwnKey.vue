<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CShortcutOverlay, type ShortcutGroup } from '../../../src';

  // The app binds the keys itself, so the overlay does not take `?`.
  const show = ref(false);

  const groups: ShortcutGroup[] = [
    {
      label: 'Log viewer',
      children: [
        { label: 'Find in the log', keys: 'mod+f' },
        { label: 'Next match', keys: 'enter' },
        { label: 'Follow new lines', keys: 'f' },
      ],
    },
  ];
</script>

<template>
  <CButton
    icon="help-circle"
    @click="show = true"
    >Log shortcuts</CButton
  >
  <CShortcutOverlay
    v-model:show="show"
    title="Log viewer shortcuts"
    :groups="groups"
    :hotkey="false"
  />
</template>
