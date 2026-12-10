<script setup lang="ts">
  // What a read-only place shows where a value would be and there is none:
  // a dash, as a blank reads as a rendering bug, and words for a screen
  // reader, which would read the dash as a sign or not at all. One for the
  // kit: a description item's value, an empty read-only key-value field, a
  // table's empty cell.
  withDefaults(
    defineProps<{
      /** What a screen reader says in place of the dash. */
      label?: string;
    }>(),
    { label: 'No value' },
  );
</script>

<template>
  <span class="c-no-value"
    ><span aria-hidden="true">—</span
    ><span class="c-visually-hidden">{{ label }}</span></span
  >
</template>

<style scoped>
  .c-no-value {
    color: var(--no-value-fg);
  }
</style>
