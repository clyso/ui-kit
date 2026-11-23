<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCommandPalette,
    type SelectEntry,
    type SelectValue,
  } from '../../../src';

  // Commands, each with the keys that run it without the palette. The keys
  // are shown only: the app binds them.
  const show = ref(false);
  const ran = ref('');

  const COMMANDS: SelectEntry[] = [
    {
      type: 'group',
      key: 'go',
      label: 'Go to',
      children: [
        {
          value: 'go-overview',
          label: 'Go to overview',
          icon: 'home',
          shortcut: 'g o',
        },
        {
          value: 'go-clusters',
          label: 'Go to clusters',
          icon: 'clusters',
          shortcut: 'g c',
        },
        {
          value: 'go-buckets',
          label: 'Go to buckets',
          icon: 'buckets',
          shortcut: 'g b',
        },
      ],
    },
    {
      type: 'group',
      key: 'do',
      label: 'Actions',
      children: [
        {
          value: 'refresh',
          label: 'Refresh this page',
          icon: 'refresh',
          shortcut: 'mod+r',
        },
        {
          value: 'bucket',
          label: 'Create a bucket',
          icon: 'add',
          shortcut: 'c',
        },
        {
          value: 'theme',
          label: 'Switch the theme',
          icon: 'moon',
          shortcut: 'mod+shift+l',
        },
        { value: 'logout', label: 'Sign out', icon: 'logout' },
      ],
    },
  ];

  function run(value: SelectValue): void {
    ran.value = String(value);
  }
</script>

<template>
  <div class="palette-commands">
    <CButton
      icon="search"
      @click="show = true"
      >Run a command</CButton
    >
    <span
      v-if="ran"
      class="palette-commands__note"
      >Ran <code>{{ ran }}</code></span
    >
  </div>

  <CCommandPalette
    v-model:show="show"
    :options="COMMANDS"
    placeholder="Type a command"
    :show-count="false"
    :hotkey="false"
    @select="run"
  />
</template>

<style scoped>
  .palette-commands {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }

  .palette-commands__note {
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .palette-commands__note code {
    font-family: var(--font-mono);
    color: var(--fg-1);
  }
</style>
