<script setup lang="ts">
  import { CPopover } from '../../../src';

  const PEOPLE = ['Anna Schmidt', 'Ben Carter', 'Elena Rossi'];
</script>

<template>
  <CPopover trigger="hover">
    <button
      type="button"
      class="people"
    >
      3 people on this page
    </button>
    <template #content>
      <ul class="people__list">
        <li
          v-for="name in PEOPLE"
          :key="name"
        >
          {{ name }}
        </li>
      </ul>
    </template>
  </CPopover>
</template>

<style scoped>
  .people {
    padding: 0;
    font: inherit;
    font-size: var(--fs-sm);
    color: var(--fg-2);
    cursor: default;
    background: none;
    border: none;
  }

  .people:focus-visible {
    border-radius: var(--radius-sm);
    outline: none;
    box-shadow: var(--ring-out);
  }

  .people__list {
    display: grid;
    gap: var(--space-1);
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
