<script setup lang="ts">
  import CKbd from '../CKbd/CKbd.vue';

  // The way out of a box that keeps Tab for itself, a terminal or a code
  // editor (WCAG 2.1.2): the words, which its input reads out by naming
  // `id` in its `aria-describedby`, and while `shown` the keys, at the
  // corner of the positioned box around it.
  defineProps<{
    /** The id the input's `aria-describedby` names. */
    id: string;
    /** What a screen reader hears: "Esc, then Tab, leaves the terminal". */
    text: string;
    /** The keys are shown at the corner. */
    shown?: boolean;
  }>();
</script>

<template>
  <span
    :id="id"
    class="c-visually-hidden"
    >{{ text }}</span
  >
  <span
    v-if="shown"
    class="c-leave-hint"
    aria-hidden="true"
    ><CKbd keys="esc tab"
  /></span>
</template>

<style scoped>
  /* Over the box's bottom corner; a press goes through to what is under. */
  .c-leave-hint {
    position: absolute;
    right: var(--space-2);
    bottom: var(--space-2);
    z-index: 1;
    pointer-events: none;
  }
</style>
