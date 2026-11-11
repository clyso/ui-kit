<script setup lang="ts">
  defineSlots<{
    /** The `CUploadItem`s, one per file. */
    default?: () => unknown;
  }>();
</script>

<template>
  <!-- Layout only: a gap between the items. Name it with `aria-label`
       ("Certificates") where the page has more than one. -->
  <ul class="c-upload-list">
    <slot></slot>
  </ul>
</template>

<style scoped>
  .c-upload-list {
    display: flex;
    flex-direction: column;
    gap: var(--upload-list-gap);
    padding: 0;
    margin: 0;
    list-style: none;
  }
</style>
