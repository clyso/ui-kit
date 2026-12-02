<script setup lang="ts">
  import { CText, CTooltip } from '../../../src';

  // The same names are listed in full right below, so the keyboard does not
  // need a stop on each short one.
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
