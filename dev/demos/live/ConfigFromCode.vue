<script setup lang="ts">
  import {
    CButton,
    useDensity,
    useTheme,
    type Density,
    type Theme,
  } from '../../../src';

  const { theme, setTheme, resetTheme } = useTheme();
  const { density, setDensity } = useDensity();

  const THEMES: Theme[] = ['light', 'dark', 'hc'];
  const DENSITIES: Density[] = ['compact', 'cozy', 'comfortable'];
</script>

<template>
  <div class="config-code">
    <p class="config-code__now">
      theme = {{ theme }} · density = {{ density }}
    </p>
    <div class="config-code__row">
      <CButton
        v-for="each in THEMES"
        :key="each"
        size="sm"
        @click="setTheme(each)"
        >setTheme('{{ each }}')</CButton
      >
      <CButton
        size="sm"
        variant="ghost"
        @click="resetTheme()"
        >resetTheme()</CButton
      >
    </div>
    <div class="config-code__row">
      <CButton
        v-for="each in DENSITIES"
        :key="each"
        size="sm"
        @click="setDensity(each)"
        >setDensity('{{ each }}')</CButton
      >
    </div>
  </div>
</template>

<style scoped>
  .config-code {
    display: grid;
    gap: var(--space-3);
  }

  .config-code__now {
    margin: 0;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    color: var(--fg-2);
  }

  .config-code__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
