<script setup lang="ts">
  import { ref, watchEffect } from 'vue';
  import {
    DENSITIES,
    DEFAULT_DENSITY,
    DEFAULT_THEME,
    THEMES,
    VERSION,
    type Density,
    type Theme,
  } from './index';

  const theme = ref<Theme>(DEFAULT_THEME);
  const density = ref<Density>(DEFAULT_DENSITY);

  watchEffect(() => {
    document.documentElement.dataset.theme = theme.value;
    document.documentElement.dataset.density = density.value;
  });

  const SEMANTIC = ['primary', 'info', 'success', 'warning', 'error'] as const;
  const SURFACES = ['bg', 'bg-elev', 'bg-deep', 'card-bg'] as const;
  const DENSITY_TOKENS = [
    '--d-input-h',
    '--d-row-h',
    '--d-text-base',
    '--d-radius',
    '--d-check-size',
    '--d-ico',
  ];
</script>

<template>
  <main class="dev">
    <header class="dev__head">
      <div>
        <h3 class="dev__title">Clyso UI Kit</h3>

        <p class="dev__meta mono-label">
          v{{ VERSION }} · phase 3 · tokens and themes
        </p>
      </div>

      <div class="dev__switchers">
        <label class="dev__field">
          <span class="mono-label">Theme</span>

          <select
            v-model="theme"
            class="dev__select"
          >
            <option
              v-for="t in THEMES"
              :key="t"
              :value="t"
            >
              {{ t }}
            </option>
          </select>
        </label>

        <label class="dev__field">
          <span class="mono-label">Density</span>

          <select
            v-model="density"
            class="dev__select"
          >
            <option
              v-for="d in DENSITIES"
              :key="d"
              :value="d"
            >
              {{ d }}
            </option>
          </select>
        </label>
      </div>
    </header>

    <section class="dev__section">
      <p class="mono-label">Semantic colours</p>

      <div class="dev__row">
        <div
          v-for="name in SEMANTIC"
          :key="name"
          class="swatch"
        >
          <span
            class="swatch__chip"
            :style="{ background: `var(--${name})` }"
          ></span>

          <span class="swatch__name mono">--{{ name }}</span>
        </div>
      </div>
    </section>

    <section class="dev__section">
      <p class="mono-label">Surfaces</p>

      <div class="dev__row">
        <div
          v-for="name in SURFACES"
          :key="name"
          class="swatch"
        >
          <span
            class="swatch__chip swatch__chip--bordered"
            :style="{ background: `var(--${name})` }"
          ></span>

          <span class="swatch__name mono">--{{ name }}</span>
        </div>
      </div>
    </section>

    <section class="dev__section">
      <p class="mono-label">Typography</p>

      <h1>NeueMachina h1</h1>

      <h3>NeueMachina h3</h3>

      <p>Poppins — body text. Migrate Ceph clusters without downtime.</p>

      <p class="mono">JetBrains Mono — 142 ops/s · 99.98% · tabular nums</p>
    </section>

    <section class="dev__section">
      <p class="mono-label">Density tokens — {{ density }}</p>

      <div class="dev__row">
        <div
          v-for="token in DENSITY_TOKENS"
          :key="token"
          class="dtoken"
        >
          <span class="dtoken__name mono">{{ token }}</span>

          <span
            class="dtoken__bar"
            :style="{ height: `var(${token})` }"
          ></span>
        </div>
      </div>

      <div class="fauxinput">field sized by var(--d-input-h)</div>
    </section>

    <section class="dev__section">
      <p class="mono-label">Pin classes — unaffected by the page theme</p>

      <div class="dev__row">
        <div class="pinned pin-light">light</div>

        <div class="pinned pin-dark">dark</div>

        <div class="pinned pin-hc">hc</div>
      </div>
    </section>
  </main>
</template>

<style scoped>
  .dev {
    max-width: 900px;
    padding: var(--space-7) var(--space-6);
    margin: 0 auto;
  }

  .dev__head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: flex-end;
    justify-content: space-between;
    padding-bottom: var(--space-5);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .dev__title {
    margin: 0;
  }

  .dev__meta {
    margin: var(--space-1) 0 0;
  }

  .dev__switchers {
    display: flex;
    gap: var(--space-4);
  }

  .dev__field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .dev__select {
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--fg-1);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--d-radius);
  }

  .dev__select:focus-visible {
    border-color: var(--primary);
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .dev__section {
    margin-top: var(--d-section);
  }

  .dev__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-top: var(--d-stack);
  }

  .swatch {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .swatch__chip {
    display: block;
    width: 72px;
    height: 44px;
    border-radius: var(--d-radius);
  }

  .swatch__chip--bordered {
    border: var(--bw-hair) solid var(--border-strong);
  }

  .swatch__name {
    font-size: var(--fs-2xs);
    color: var(--fg-3);
  }

  .dtoken {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    align-items: flex-start;
  }

  .dtoken__name {
    font-size: var(--fs-2xs);
    color: var(--fg-3);
  }

  .dtoken__bar {
    width: 40px;
    background: var(--primary);
    border-radius: var(--d-radius);
  }

  .fauxinput {
    display: flex;
    align-items: center;
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    margin-top: var(--d-stack);
    font-size: var(--d-text-base);
    color: var(--fg-2);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--d-radius);
  }

  .pinned {
    display: flex;
    flex: 1 1 160px;
    align-items: center;
    justify-content: center;
    min-height: 72px;
    font-family: var(--font-mono);
    font-size: var(--d-text-base);
    color: var(--fg-1);
    border: var(--bw-hair) solid var(--card-border);
    border-radius: var(--radius-md);
  }
</style>
