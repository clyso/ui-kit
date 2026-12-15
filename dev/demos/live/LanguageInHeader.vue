<script setup lang="ts">
  import { ref } from 'vue';
  import {
    CAvatar,
    CHeader,
    CLanguagePicker,
    CLogo,
    CText,
    CThemePicker,
  } from '../../../src';

  const LANGUAGES = ['en', 'de', 'fr', 'es', 'zh-Hans', 'ja'];
  const language = ref('en');
</script>

<template>
  <!-- As in the app: the picker at the end of the top bar, beside the
       theme and the account. -->
  <div class="language-in-header">
    <CHeader>
      <template #brand>
        <CLogo aria-label="CLYSO, home" />
      </template>
      <template #end>
        <CThemePicker />
        <CLanguagePicker
          v-model="language"
          :languages="LANGUAGES"
        />
        <CAvatar
          name="Camila Ortega"
          clickable
        />
      </template>
    </CHeader>
    <CText
      class="language-in-header__now"
      tag="p"
      >The language is
      <CText
        strong
        mono
        >{{ language }}</CText
      >.</CText
    >
  </div>
</template>

<style scoped>
  /* The bar as wide as the page it stands for, framed like a card. */
  .language-in-header {
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    border: var(--card-frame);
    border-radius: var(--card-radius);
  }

  .language-in-header__now {
    margin: 0;
    padding: var(--space-4);
  }
</style>
