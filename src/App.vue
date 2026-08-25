<script setup lang="ts">
  import { VERSION } from './index';
</script>

<template>
  <main class="dev-page">
    <h1 class="dev-page__title">Clyso UI Kit</h1>

    <p class="dev-page__meta">v{{ VERSION }} · каркас</p>
  </main>
</template>

<style scoped>
  .dev-page {
    padding: 32px;
    font-family: sans-serif;
  }

  .dev-page__title {
    margin: 0 0 8px;
    font-size: 24px;
  }

  .dev-page__meta {
    margin: 0;
    color: #666666;
  }
</style>
