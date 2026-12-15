<!--
  One section of a `CAccordion`. While the section is open, its `name` is in
  the accordion's `v-model`. `title` is the heading of the section, and the
  default slot is its content.
-->
<script setup lang="ts">
  import { computed, inject, useId, useSlots, warn } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import type { Key } from '../../types/key';
  import { ACCORDION_KEY } from '../CAccordion/context';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
    /** Identifies the section. It must be unique within the accordion. The accordion's `v-model` holds the names of the open sections. */
    name: Key;

    /** The heading of the section. For a heading with markup, use the `#title` slot. */
    title?: string;

    /** Short text at the end of the heading row, such as a count or a state ("3 fields", "on"). For markup, use the `#extra` slot. */
    extra?: string;

    /** The section is shown, but the user cannot open or close it. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    extra: undefined,
    disabled: false,
  });

  defineSlots<{
    /** The content of the section, shown while it is open. */
    default?: () => unknown;
    /** The heading, when it needs markup. Replaces `title`. */
    title?: () => unknown;
    /** The end of the heading row, when it needs markup such as a tag. Replaces `extra`. */
    extra?: () => unknown;
  }>();

  const slots = useSlots();
  const accordion = inject(ACCORDION_KEY, undefined);

  if (!accordion) {
    warn('CAccordionItem: put it in a CAccordion.');
  }

  const isOpen = computed(() => accordion?.isOpen(props.name) ?? false);
  const panelId = useId();
  const headerId = useId();

  function toggle(): void {
    if (!props.disabled) {
      accordion?.toggle(props.name);
    }
  }
</script>

<template>
  <div
    class="c-accordion-item"
    :class="{
      'c-accordion-item--open': isOpen,
      'c-accordion-item--disabled': disabled,
    }"
  >
    <h3 class="c-accordion-item__heading">
      <button
        :id="headerId"
        type="button"
        class="c-accordion-item__header"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? panelId : undefined"
        :disabled="disabled"
        @click="toggle"
      >
        <span class="c-accordion-item__title">
          <slot name="title">{{ title }}</slot>
        </span>
        <span
          v-if="extra || hasContent(slots.extra?.())"
          class="c-accordion-item__extra"
        >
          <slot name="extra">{{ extra }}</slot>
        </span>
        <CIcon
          class="c-accordion-item__chevron"
          name="chevron-down"
        />
      </button>
    </h3>

    <CCollapseTransition :show="isOpen">
      <div
        :id="panelId"
        class="c-accordion-item__body"
        role="region"
        :aria-labelledby="headerId"
      >
        <slot></slot>
      </div>
    </CCollapseTransition>
  </div>
</template>

<style scoped>
  .c-accordion-item + .c-accordion-item {
    border-top: var(--accordion-line);
  }

  .c-accordion-item__heading {
    margin: 0;
    font: inherit;
  }

  /* The whole row is the button: the title, what it says at the end, and a
     chevron at the far end that turns over when the section opens. Hover
     fills the row from frame to frame, as a table row; the frame's rounding
     clips the first and last. */
  .c-accordion-item__header {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    min-height: var(--accordion-row-h);
    padding: 0 var(--accordion-pad-x);
    margin: 0;
    font: inherit;
    text-align: left;
    color: var(--accordion-title-fg);
    cursor: pointer;
    background: transparent;
    border: 0;
    transition: background-color 120ms;
  }

  .c-accordion-item__header:hover:not(:disabled) {
    color: var(--accordion-hover-fg, var(--accordion-title-fg));
    background: var(--accordion-hover-bg);
  }

  .c-accordion-item__header:active:not(:disabled) {
    background: var(--accordion-press-bg);
  }

  /* Transparent: forced colours draw it, as they drop the shadow. */
  .c-accordion-item__header:focus-visible {
    outline: var(--focus-ring-width) solid transparent;
    outline-offset: calc(-1 * var(--focus-ring-width));
    box-shadow: var(--ring-in);
  }

  .c-accordion-item__header:disabled {
    color: var(--accordion-disabled-fg);
    cursor: not-allowed;
    opacity: var(--accordion-disabled-opacity, 1);
  }

  .c-accordion-item__header:disabled .c-accordion-item__chevron,
  .c-accordion-item__header:disabled .c-accordion-item__extra {
    color: inherit;
  }

  /* Short of room, the title keeps its longest word and the end text gives
     way: it wraps under itself, on the right. */
  .c-accordion-item__title {
    flex: 1;
    font-size: var(--d-text-base);
    font-weight: 500;
  }

  .c-accordion-item--open .c-accordion-item__title {
    color: var(--accordion-open-fg, inherit);
  }

  .c-accordion-item__extra {
    flex: 0 1 auto;
    font-size: var(--d-text-sm);
    text-align: right;
    color: var(--accordion-extra-fg);
  }

  .c-accordion-item__chevron {
    --icon-size: var(--ico-md);

    flex: none;
    color: var(--accordion-chevron-fg);
    transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .c-accordion-item--open .c-accordion-item__chevron {
    color: var(--accordion-open-fg, var(--accordion-chevron-fg));
    transform: rotate(180deg);
  }

  /* Under the title, on its left edge, with air between it and the row. */
  .c-accordion-item__body {
    padding: var(--accordion-body-gap) var(--accordion-pad-x)
      var(--accordion-body-pb);
    font-size: var(--d-text-base);
    line-height: 1.6;
    color: var(--accordion-body-fg);
  }

  @media (prefers-reduced-motion: reduce) {
    .c-accordion-item__chevron,
    .c-accordion-item__header {
      transition: none;
    }
  }
</style>
