<script setup lang="ts">
  import { CTime } from '../../../src';

  const at = Date.now() - 2 * 86_400_000;
  const LOCALES = ['en-GB', 'de-DE', 'fr-FR', 'es-ES'];
</script>

<template>
  <dl class="time-locales">
    <template
      v-for="locale in LOCALES"
      :key="locale"
    >
      <dt>{{ locale }}</dt>
      <dd>
        <CTime
          :value="at"
          :locale="locale"
        />
        ·
        <CTime
          :value="at"
          format="datetime"
          :locale="locale"
        />
      </dd>
    </template>
  </dl>
</template>

<style scoped>
  .time-locales {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: var(--space-2) var(--space-4);
    margin: 0;
    font-size: var(--fs-sm);
    color: var(--fg-1);
  }

  .time-locales dt {
    font-family: var(--font-mono);
    color: var(--fg-3);
  }

  .time-locales dd {
    margin: 0;
  }
</style>
