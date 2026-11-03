<script setup lang="ts">
  import { DENSITIES, THEMES, VERSION, useDensity, useTheme } from '../../src';

  const { theme, setTheme } = useTheme();
  const { density, setDensity } = useDensity();
</script>

<template>
  <header class="topbar">
    <a
      class="topbar__brand"
      href="#/"
    >
      CLYSO UI Kit
      <span class="topbar__version">{{ VERSION }}</span>
    </a>

    <div class="topbar__controls">
      <div
        class="seg"
        role="group"
        aria-label="Theme"
      >
        <button
          v-for="item in THEMES"
          :key="item"
          type="button"
          class="seg__item"
          :aria-pressed="theme === item"
          @click="setTheme(item)"
        >
          {{ item }}
        </button>
      </div>

      <div
        class="seg"
        role="group"
        aria-label="Density"
      >
        <button
          v-for="item in DENSITIES"
          :key="item"
          type="button"
          class="seg__item"
          :aria-pressed="density === item"
          @click="setDensity(item)"
        >
          {{ item }}
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
  .topbar {
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    gap: var(--space-6);
    align-items: center;
    justify-content: space-between;
    height: 52px;
    padding: 0 var(--space-6);
    background: var(--card-bg);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .topbar__brand {
    display: flex;
    gap: var(--space-3);
    align-items: baseline;
    font-family: var(--font-display);
    font-size: var(--fs-lg);
    font-weight: 700;
    letter-spacing: var(--tracking-tight);
    color: var(--fg-1);
    text-decoration: none;
  }

  .topbar__version {
    font-family: var(--font-mono);
    font-size: var(--fs-tiny);
    font-weight: 400;
    color: var(--fg-3);
  }

  .topbar__controls {
    display: flex;
    gap: var(--space-4);
    align-items: center;
  }

  .seg {
    display: inline-flex;
    padding: 2px;
    background: var(--bg-deep);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-pill);
  }

  .seg__item {
    padding: 4px 10px;
    font-family: var(--font-sans);
    font-size: var(--fs-tiny);
    font-weight: 600;
    letter-spacing: var(--tracking-loose);
    text-transform: uppercase;
    color: var(--fg-3);
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: var(--radius-pill);
  }

  .seg__item:hover {
    color: var(--fg-1);
  }

  .seg__item[aria-pressed='true'] {
    color: var(--on-primary);
    background: var(--primary);
  }

  .seg__item:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  /* Phone: the switches wrap under the brand instead of running off screen. */
  @media (max-width: 767px) {
    .topbar {
      position: static;
      flex-wrap: wrap;
      gap: var(--space-2) var(--space-4);
      height: auto;
      padding: var(--space-2) var(--space-4);
    }

    .topbar__version {
      display: none;
    }

    .topbar__controls {
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .seg__item {
      padding: 4px 8px;
    }
  }
</style>
