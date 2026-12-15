<!--
  The files of an upload, one `CUploadItem` each: under a `CUploadDrop`, or
  alone for the files a form already has.
-->
<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';

  // Native attributes (`HTMLAttributes`) go to its `<ul>`.
  defineProps</* @vue-ignore */ HTMLAttributes>();

  defineSlots<{
    /** The files, one `CUploadItem` for each. */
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
