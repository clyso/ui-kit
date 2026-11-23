<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CCommandPalette,
    type SelectEntry,
    type SelectOption,
    type SelectValue,
  } from '../../../src';

  // Pages with their icons; while nothing is typed, the ones opened lately.
  // `v-model` is the page the user is on: ticked, its icon and name in the
  // accent, and the cursor starts there.
  const show = ref(false);
  const opened = ref<SelectValue>('/clusters');

  const PAGES: SelectEntry[] = [
    {
      type: 'group',
      key: 'pages',
      label: 'Pages',
      children: [
        { value: '/', label: 'Overview', icon: 'home' },
        { value: '/clusters', label: 'Clusters', icon: 'clusters' },
        { value: '/buckets', label: 'Buckets', icon: 'buckets' },
        { value: '/policies', label: 'Policies', icon: 'policies' },
        { value: '/monitor', label: 'Monitoring', icon: 'monitor' },
      ],
    },
    {
      type: 'group',
      key: 'account',
      label: 'Account',
      children: [
        { value: '/users', label: 'Users', icon: 'users' },
        { value: '/keys', label: 'Access keys', icon: 'key' },
        { value: '/settings', label: 'Settings', icon: 'settings' },
      ],
    },
  ];

  const ALL = PAGES.flatMap((entry) =>
    entry.type === 'group' ? entry.children : [entry],
  );

  // The app keeps the history: newest first, five at most.
  const recent = ref<SelectOption[]>(
    ['/clusters', '/buckets', '/settings'].flatMap(
      (url) => ALL.find((page) => page.value === url) ?? [],
    ),
  );

  function go(value: SelectValue, option: SelectOption): void {
    recent.value = [
      option,
      ...recent.value.filter((page) => page.value !== value),
    ].slice(0, 5);
  }

  function forget(value: SelectValue): void {
    recent.value = recent.value.filter((page) => page.value !== value);
  }
</script>

<template>
  <div class="palette-navigate">
    <CButton
      icon="search"
      @click="show = true"
      >Go to a page</CButton
    >
    <span class="palette-navigate__note"
      >You are on <code>{{ opened }}</code></span
    >
  </div>

  <CCommandPalette
    v-model:show="show"
    v-model="opened"
    :options="PAGES"
    :recent="recent"
    recent-empty-label="No pages opened yet."
    placeholder="Go to a page"
    :hotkey="false"
    @select="go"
    @remove-recent="forget"
  />
</template>

<style scoped>
  .palette-navigate {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }

  .palette-navigate__note {
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .palette-navigate__note code {
    font-family: var(--font-mono);
    color: var(--fg-1);
  }
</style>
