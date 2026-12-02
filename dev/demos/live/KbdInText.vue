<script setup lang="ts">
  import { CKbd } from '../../../src';
</script>

<template>
  <ul class="kbd-in-text">
    <li>Press <CKbd keys="mod+k" /> to search clusters, buckets and people.</li>
    <li>
      <CKbd keys="shift+enter" /> adds a line; <CKbd keys="enter" /> sends.
    </li>
    <li><CKbd keys="esc" /> closes the panel.</li>
    <li>
      Go to Clusters with <CKbd keys="g c" />, to Buckets with
      <CKbd keys="g b" />.
    </li>
    <li>Reload the list: <CKbd keys="mod+shift+r" /></li>
  </ul>
</template>

<style scoped>
  .kbd-in-text {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
