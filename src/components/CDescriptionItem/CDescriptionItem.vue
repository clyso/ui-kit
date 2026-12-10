<!--
  One fact in a `CDescriptionList`: `label` says what it is, the default
  slot holds the value.
-->
<script setup lang="ts">
  import { computed, inject, useSlots, warn } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import { hasContent } from '../../helpers/slots';
  import { DESCRIPTION_LIST_KEY } from '../CDescriptionList/context';
  import CSkeleton from '../CSkeleton/CSkeleton.vue';
  import NoValue from './NoValue.vue';

  // Native attributes (`HTMLAttributes`) go to its root `<div>`.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /** What the value is: "Owner". Markup goes in `#label`. */
    label?: string;

    /** How many of the list's columns it takes: a long description takes them all. */
    span?: number | 'all';

    /**
     * `id`: an identifier, in the code font and broken anywhere. Prose
     * stays in the text font: a pane set all in mono reads as a dump.
     */
    type?: 'id';
  }

  const props = withDefaults(defineProps<Props>(), {
    label: undefined,
    span: 1,
    type: undefined,
  });

  defineSlots<{
    /** The value. Left empty, a dash: a blank reads as a rendering bug. */
    default?: () => unknown;
    /** The label with markup of its own. */
    label?: () => unknown;
  }>();

  const slots = useSlots();
  const list = inject(DESCRIPTION_LIST_KEY, undefined);

  const placement = computed(() => list?.placement.value ?? 'left');
  const columns = computed(() => list?.columns.value ?? 1);

  // A pair takes two grid tracks a column when the label is on the left.
  const cells = computed(() => {
    const span =
      props.span === 'all'
        ? columns.value
        : Math.min(Math.max(1, Math.floor(Number(props.span))), columns.value);

    return placement.value === 'left' ? span * 2 : span;
  });

  if (!list) {
    warn('CDescriptionItem: put it in a CDescriptionList.');
  }

  const hasValue = (): boolean => hasContent(slots.default?.());

  // A skeleton as long as a value usually is, varied by the label.
  const skeletonWidth = computed(
    () => `${10 + (((props.label?.length ?? 4) * 7) % 15)}ch`,
  );
</script>

<template>
  <div
    class="c-description-item"
    :class="`c-description-item--${placement}`"
    :style="{ gridColumn: `span ${cells}` }"
  >
    <dt class="c-description-item__label">
      <slot name="label">{{ label }}</slot>
    </dt>
    <dd
      class="c-description-item__value"
      :class="{ 'c-description-item__value--id': type === 'id' }"
    >
      <CSkeleton
        v-if="list?.firstLoad.value"
        type="text"
        :width="skeletonWidth"
      />
      <slot v-else-if="hasValue()"></slot>
      <NoValue
        v-else
        :label="list?.noValueLabel.value"
      />
    </dd>
  </div>
</template>

<style scoped>
  /* Label left: the pair is one cell of the list's grid, placed whole,
     and its label and value sit on the list's own tracks (subgrid), so
     every label shares one column and every value one edge. */
  .c-description-item--left {
    display: grid;
    grid-template-columns: subgrid;
    min-width: 0;
  }

  .c-description-item--left > .c-description-item__value {
    grid-column: 2 / -1;
  }

  /* The small label and its value read as one line: on one baseline, not
     both hung from the top, where the smaller label sits higher. */
  .c-description-item--left > .c-description-item__label,
  .c-description-item--left > .c-description-item__value {
    align-self: baseline;
  }

  .c-description-item--top {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  .c-description-item__label {
    align-self: start;
    min-width: 0;
    font-size: var(--d-text-meta);
    font-weight: 600;
    line-height: 1.5;
    letter-spacing: var(--tracking-loose);
    overflow-wrap: break-word;
    text-transform: uppercase;
    color: var(--desc-label-fg);
  }

  .c-description-item__value {
    align-self: start;
    min-width: 0;
    margin: 0;
    font-variant-numeric: tabular-nums;
    line-height: 1.5;
    overflow-wrap: break-word;
    color: var(--desc-value-fg);
  }

  .c-description-item__value--id {
    font-family: var(--font-mono);
    font-size: 0.92em;
    word-break: break-all;
  }
</style>
