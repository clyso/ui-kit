<script setup lang="ts">
  import { computed, inject, useId, useSlots, warn } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import { ACCORDION_KEY, type AccordionName } from '../CAccordion/context';
  import CCollapseTransition from '../CCollapseTransition/CCollapseTransition.vue';
  import CIcon from '../CIcon/CIcon.vue';

  interface Props {
    /** Unique in the accordion; `v-model` carries it. */
    name: AccordionName;

    /** The section's heading. Markup goes in `#title`. */
    title?: string;

    /** At the header's end: a count or a state ("3 fields", "on"). Markup goes in `#extra`. */
    extra?: string;

    /** Shown but not opened or closed. */
    disabled?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    extra: undefined,
    disabled: false,
  });

  defineSlots<{
    /** What the section holds. */
    default?: () => unknown;
    /** The heading with markup of its own. */
    title?: () => unknown;
    /** The header's end with markup: a tag, a count. */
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
        <CIcon
          class="c-accordion-item__chevron"
          name="chevron-right"
        />
        <span class="c-accordion-item__title">
          <slot name="title">{{ title }}</slot>
        </span>
        <span
          v-if="extra || hasContent(slots.extra?.())"
          class="c-accordion-item__extra"
        >
          <slot name="extra">{{ extra }}</slot>
        </span>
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

  /* The whole header is the button. Hover colours the title and the
     chevron with no fill: a filled header would read as a box glued to
     the open content. */
  .c-accordion-item__header {
    display: flex;
    gap: 12px;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    padding: 14px 16px;
    margin: 0;
    font: inherit;
    text-align: left;
    color: var(--accordion-title-fg, var(--fg-1));
    cursor: pointer;
    background: transparent;
    border: 0;
  }

  .c-accordion-item__header:focus-visible {
    outline: none;
    box-shadow: var(--ring-in);
  }

  .c-accordion-item__header:disabled {
    color: var(--fg-disabled);
    cursor: not-allowed;
    opacity: var(--accordion-disabled-opacity, 1);
  }

  .c-accordion-item__header:disabled .c-accordion-item__chevron,
  .c-accordion-item__header:disabled .c-accordion-item__extra {
    color: inherit;
  }

  .c-accordion-item__chevron {
    --icon-size: 14px;
    --icon-stroke: 2;

    flex: none;
    color: var(--accordion-chevron-fg, var(--fg-3));
    transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  .c-accordion-item--open .c-accordion-item__chevron {
    transform: rotate(90deg);
  }

  .c-accordion-item__title {
    flex: 1;
    min-width: 0;
    font-size: 13px;
    font-weight: 500;
    transition: color 120ms;
  }

  .c-accordion-item__header:hover:not(:disabled) .c-accordion-item__title,
  .c-accordion-item__header:hover:not(:disabled) .c-accordion-item__chevron {
    color: var(--accordion-hover-fg);
  }

  .c-accordion-item__header:active:not(:disabled) .c-accordion-item__title {
    opacity: 0.8;
  }

  .c-accordion-item--open .c-accordion-item__title,
  .c-accordion-item--open .c-accordion-item__chevron {
    color: var(--accordion-open-fg, inherit);
  }

  .c-accordion-item__extra {
    flex: none;
    font-size: var(--fs-2xs);
    color: var(--accordion-extra-fg, var(--fg-3));
  }

  /* Under the title, past the chevron. */
  .c-accordion-item__body {
    padding: 0 16px 16px 42px;
    font-size: 13px;
    line-height: 1.6;
    color: var(--accordion-body-fg, var(--fg-2));
  }

  @media (prefers-reduced-motion: reduce) {
    .c-accordion-item__chevron {
      transition: none;
    }
  }
</style>
