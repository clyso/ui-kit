<script setup lang="ts">
  import { ref } from 'vue';
  import { CButton, CInput, CKbd, CText, CTooltip } from '../../../src';

  const query = ref('');
</script>

<template>
  <div class="kbd-in-place">
    <CInput
      v-model="query"
      type="search"
      placeholder="Search"
      aria-label="Search"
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

    <CText
      class="kbd-in-place__hints"
      tag="p"
      size="xs"
      tone="muted"
    >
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
    </CText>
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
  }
</style>
