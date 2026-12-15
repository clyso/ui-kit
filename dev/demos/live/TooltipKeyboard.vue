<script setup lang="ts">
  import { CText, CTooltip } from '../../../src';

  // The full names are listed right below, so keyboard users do not need to
  // stop on each set of initials.
  const PEOPLE = ['Camila Ortega', 'Tobias Weber', 'Lena Ho'];
</script>

<template>
  <div class="tooltip-keyboard">
    <div class="tooltip-keyboard__short">
      <CTooltip
        v-for="person in PEOPLE"
        :key="person"
        :content="person"
        :keyboard="false"
      >
        <CText
          tone="strong"
          mono
          >{{
            person
              .split(' ')
              .map((word) => word[0])
              .join('')
          }}</CText
        >
      </CTooltip>
    </div>
    <CText
      tag="p"
      size="sm"
      tone="muted"
      >Members: {{ PEOPLE.join(', ') }}</CText
    >
  </div>
</template>

<style scoped>
  .tooltip-keyboard {
    display: grid;
    gap: var(--space-2);
  }

  .tooltip-keyboard__short {
    display: flex;
    gap: var(--space-3);
  }
</style>
