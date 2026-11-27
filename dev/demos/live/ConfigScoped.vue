<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CConfigProvider,
    CSegmented,
    CSelect,
    CStatCard,
    CTag,
    type Theme,
  } from '../../../src';

  const theme = ref<Theme>('dark');
  const city = ref<string | null>('frankfurt');
</script>

<template>
  <div class="config-scoped">
    <CSegmented
      v-model="theme"
      aria-label="The panel's theme"
      size="sm"
      :options="[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
        { value: 'hc', label: 'High contrast' },
      ]"
    />

    <!-- Only this panel takes the theme: the page around it keeps its own. -->
    <CConfigProvider
      class="config-scoped__panel"
      :theme="theme"
      target="self"
    >
      <div class="config-scoped__head">
        <CTag
          color="success"
          dot
          >Healthy</CTag
        >
        <CButton size="sm">Open cluster</CButton>
      </div>
      <!-- Its list opens inside the panel, so it takes the panel's theme. -->
      <CSelect
        v-model="city"
        aria-label="City"
        :options="[
          { value: 'frankfurt', label: 'Frankfurt' },
          { value: 'stockholm', label: 'Stockholm' },
          { value: 'lisbon', label: 'Lisbon' },
        ]"
      />
      <CStatCard
        label="Replication lag"
        :value="2.4"
        unit="s"
        delta="0.6 s"
        trend="down"
        sentiment="good"
        footnote="vs 1 h ago"
      />
    </CConfigProvider>
  </div>
</template>

<style scoped>
  .config-scoped {
    display: grid;
    gap: var(--space-3);
    justify-items: start;
    width: 100%;
  }

  .config-scoped__panel {
    box-sizing: border-box;
    display: grid;
    gap: var(--space-3);
    width: min(340px, 100%);
    padding: var(--space-5);
    color: var(--fg-1);
    background: var(--bg);
    border: var(--bw-hair) solid var(--border);
    border-radius: var(--radius-md);
  }

  .config-scoped__head {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: space-between;
  }
</style>
