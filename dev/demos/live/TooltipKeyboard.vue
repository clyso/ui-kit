<script setup lang="ts">
  import { CTooltip } from '../../../src';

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
        <span class="tooltip-keyboard__initials">{{
          person
            .split(' ')
            .map((word) => word[0])
            .join('')
        }}</span>
      </CTooltip>
    </div>
    <p class="tooltip-keyboard__list">Members: {{ PEOPLE.join(', ') }}</p>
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

  .tooltip-keyboard__initials {
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .tooltip-keyboard__list {
    margin: 0;
    font-size: var(--fs-xs);
    color: var(--fg-3);
  }
</style>
