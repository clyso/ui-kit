<script setup lang="ts">
  // What a read-only place shows where a value would be and there is none:
  // a dash, as a blank reads as a rendering bug, and words for a screen
  // reader, which would read the dash as a sign or not at all. One for the
  // kit: a description item's value, an empty read-only key-value field, a
  // table's empty cell.
  import { computed } from 'vue';
  import { useLocale } from '../../i18n/useLocale';

  const props = withDefaults(
    defineProps<{
      /** What screen readers say instead of the dash. When not set, the locale's text is used ("No value" in English). */
      label?: string;
    }>(),
    { label: undefined },
  );

  const locale = useLocale();
  const text = computed(
    () => props.label ?? locale.value.descriptionList.noValue,
  );
</script>

<template>
  <span class="c-no-value"
    ><span aria-hidden="true">—</span
    ><span class="c-visually-hidden">{{ text }}</span></span
  >
</template>

<style scoped>
  .c-no-value {
    color: var(--no-value-fg);
  }
</style>
