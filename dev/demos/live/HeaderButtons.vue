<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CButton,
    CDensityPicker,
    CHeader,
    CLanguagePicker,
    CLogo,
    CThemePicker,
  } from '../../../src';

  const LANGUAGES = ['en', 'de', 'fr', 'es', 'zh-Hans', 'ja'];
  const language = ref('en');
</script>

<template>
  <!-- As in an app: the language, two icon-only switches, the tenant and the
       account, all ghost buttons in the `end` slot. -->
  <div class="header-buttons">
    <CHeader>
      <template #brand>
        <CLogo aria-label="CLYSO, home" />
      </template>
      <template #end>
        <CLanguagePicker
          v-model="language"
          :languages="LANGUAGES"
        />
        <CDensityPicker />
        <CThemePicker />
        <CButton
          variant="ghost"
          icon="building"
          >default</CButton
        >
        <CButton
          variant="ghost"
          icon="user"
          >Camila Ortega</CButton
        >
      </template>
    </CHeader>
  </div>
</template>

<style scoped>
  /* The bar as wide as the page it stands for, framed like a card. */
  .header-buttons {
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }
</style>
