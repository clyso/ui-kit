<script setup lang="ts">
  interface Props {
    /**
     * Number of columns on a wide enough row. Fields stack into one column when
     * the row itself is narrow, regardless of this value.
     */
    columns?: 2 | 3;
  }

  withDefaults(defineProps<Props>(), { columns: 2 });
</script>

<template>
  <div
    class="c-field-row"
    :class="`c-field-row--${columns}`"
  >
    <slot></slot>
  </div>
</template>

<style scoped>
  /*
   * A container query, not a viewport one: this row does not know whether it
   * sits in a full-width form or in a 320px drawer, and the window size cannot
   * tell it. `--d-stack` keeps the gap on the density scale.
   */
  .c-field-row {
    container-type: inline-size;
    display: grid;
    gap: var(--d-stack);
  }

  /* Vue puts the scope attribute on a child component's root element, so this
     reaches the fields without :deep(). */
  .c-field-row > * {
    min-width: 0;
  }

  @container (min-width: 480px) {
    .c-field-row--2 {
      grid-template-columns: 1fr 1fr;
    }

    .c-field-row--3 {
      grid-template-columns: 1fr 1fr 1fr;
    }
  }
</style>
