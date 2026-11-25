<script setup lang="ts">
  import { CButton, CPopover } from '../../../src';

  const PEOPLE = ['Anna Schmidt', 'Ben Carter', 'Elena Rossi'];
</script>

<template>
  <CPopover trigger="hover">
    <CButton variant="link">3 people on this page</CButton>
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
  .people__list {
    display: grid;
    gap: var(--space-1);
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
