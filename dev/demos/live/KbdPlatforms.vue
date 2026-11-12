<script setup lang="ts">
  import { CKbd } from '../../../src';

  const shortcuts = [
    { keys: 'mod+k', what: 'Search' },
    { keys: 'mod+shift+p', what: 'Command palette' },
    { keys: 'alt+up', what: 'Move row up' },
    { keys: 'mod+backspace', what: 'Delete the row' },
  ];
</script>

<template>
  <table class="kbd-platforms">
    <thead>
      <tr>
        <th>Action</th>
        <th>Mac</th>
        <th>Windows, Linux</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="shortcut in shortcuts"
        :key="shortcut.keys"
      >
        <td>{{ shortcut.what }}</td>
        <td>
          <CKbd
            :keys="shortcut.keys"
            platform="mac"
          />
        </td>
        <td>
          <CKbd
            :keys="shortcut.keys"
            platform="other"
          />
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
  .kbd-platforms {
    border-collapse: collapse;
  }

  .kbd-platforms th {
    padding: 0 var(--space-5) var(--space-2) 0;
    font-size: var(--d-text-meta);
    font-weight: 600;
    color: var(--fg-3);
    text-align: left;
  }

  .kbd-platforms td {
    padding: var(--space-2) var(--space-5) var(--space-2) 0;
  }
</style>
