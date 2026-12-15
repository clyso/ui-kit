<script setup lang="ts">
  import { provide } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type { Key } from '../../types/key';
  import { ACCORDION_KEY } from './context';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** Only one section can be open at a time: opening a section closes the one that was open. */
    single?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    single: false,
  });

  /** The `name`s of the sections that are open. */
  const open = defineModel<Key[]>({ default: () => [] });

  defineSlots<{
    /** The sections: one `CAccordionItem` for each. */
    default?: () => unknown;
  }>();

  provide(ACCORDION_KEY, {
    isOpen: (name) => open.value.includes(name),
    toggle(name) {
      if (open.value.includes(name)) {
        open.value = open.value.filter((each) => each !== name);
      } else {
        open.value = props.single ? [name] : [...open.value, name];
      }
    },
  });
</script>

<template>
  <div class="c-accordion">
    <slot></slot>
  </div>
</template>

<style scoped>
  /* Sections in one frame, a rule between them. */
  .c-accordion {
    overflow: hidden;
    font-family: var(--font-sans);
    background: var(--accordion-bg);
    border: var(--accordion-frame);
    border-radius: var(--accordion-radius);
  }
</style>
