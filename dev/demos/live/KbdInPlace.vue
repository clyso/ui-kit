<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CInput, CKbd, CTooltip } from '../../../src';

  const query = ref('');
</script>

<template>
  <div class="kbd-in-place">
    <CInput
      v-model="query"
      type="search"
      placeholder="Search"
      label="Search"
    >
      <template #suffix>
        <CKbd keys="mod+k" />
      </template>
    </CInput>

    <CTooltip>
      <CButton
        icon="refresh"
        label="Reload"
      />
      <template #content>Reload <CKbd keys="mod+shift+r" /></template>
    </CTooltip>

    <p class="kbd-in-place__hints">
      <span><CKbd plain>↑ ↓</CKbd> move</span>
      <span
        ><CKbd
          plain
          keys="enter"
        />
        open</span
      >
      <span
        ><CKbd
          plain
          keys="esc"
        />
        close</span
      >
    </p>
  </div>
</template>

<style scoped>
  .kbd-in-place {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
  }

  .kbd-in-place__hints {
    display: flex;
    gap: var(--space-4);
    margin: 0;
    font-size: var(--d-text-meta);
    color: var(--fg-3);
  }
</style>
