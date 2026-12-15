<script setup lang="ts">
  import { computed } from 'vue';
  import type { HTMLAttributes } from 'vue';
  import type {
    StackAlign,
    StackDirection,
    StackGap,
    StackJustify,
    StackTag,
  } from '../../types/stack';

  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * `vertical` (the default) places the blocks one under another, and
     * `horizontal` places them side by side. To switch on a phone, bind it:
     * `:direction="isMobile ? 'vertical' : 'horizontal'"`.
     */
    direction?: StackDirection;

    /**
     * The space between the blocks, as a step of the spacing scale
     * (`--space-*`) by name: `0` none, `1` 4 px, `2` 8 px, `3` 12 px, `4`
     * 16 px, `5` 20 px, `6` 24 px, `7` 32 px, `8` 40 px, `9` 56 px, `9b`
     * 64 px, `10` 72 px, `12` 96 px. `stack` (the default) follows the
     * density, like the space between a form's fields: 16 px in cozy, 10 px
     * in compact, 24 px in comfortable. The same space is used between
     * wrapped lines.
     */
    gap?: StackGap;

    /**
     * How the blocks are aligned across the stack. In a column, `stretch`
     * (the default) makes every block as wide as the stack, and `start`,
     * `center` and `end` keep each block at its own width, on the left, in
     * the middle or on the right. In a row, the blocks line up at the top
     * (`start`), in the middle (`center`), at the bottom (`end`) or on their
     * first line of text (`baseline`); `stretch` makes them as tall as the
     * tallest one.
     */
    align?: StackAlign;

    /**
     * Where the blocks go along the stack when it is longer than the blocks
     * need. `start` (the default), `center` and `end` gather them at the
     * start, in the middle or at the end. `space-between` shares the free
     * space between the blocks, `space-around` also puts some around them,
     * and `space-evenly` makes all the spaces equal. A column is longer than
     * its blocks only when it has a set height.
     */
    justify?: StackJustify;

    /**
     * Blocks that do not fit in the row move to the next line, with `gap`
     * between the lines. A column wraps only when it has a set height.
     */
    wrap?: boolean;

    /**
     * The HTML element to render: `div` (the default), `section`, `header`,
     * `footer` or `nav`. Use `ul` or `ol` for a list: it is shown without
     * bullets but is still read as a list, and its blocks must be `li`
     * elements (a `CStack` or a `CSpace` with `tag="li"`). Use `li` for an
     * item of such a list.
     */
    tag?: StackTag;
  }

  const props = withDefaults(defineProps<Props>(), {
    direction: 'vertical',
    gap: 'stack',
    align: 'stretch',
    justify: 'start',
    wrap: false,
    tag: 'div',
  });

  defineSlots<{
    /** The blocks. Each child is laid out as it is, without a wrapper. */
    default?: () => unknown;
  }>();

  // A list shown without bullets stays a list for VoiceOver only with its
  // role written out.
  const isList = computed(() => props.tag === 'ul' || props.tag === 'ol');
</script>

<template>
  <component
    :is="tag"
    class="c-stack"
    :class="[
      `c-stack--${direction}`,
      `c-stack--gap-${gap}`,
      `c-stack--align-${align}`,
      `c-stack--justify-${justify}`,
      { 'c-stack--wrap': wrap, 'c-stack--list': isList },
    ]"
    :role="isList ? 'list' : undefined"
  >
    <slot></slot>
  </component>
</template>

<style scoped>
  /* The gap is on the stack, so the blocks need no wrapper and no margin of
     their own. `min-width: 0` lets it narrow inside a row of its own. */
  .c-stack {
    display: flex;
    min-width: 0;
  }

  .c-stack--vertical {
    flex-direction: column;
  }

  .c-stack--wrap {
    flex-wrap: wrap;
  }

  .c-stack--list {
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .c-stack--gap-0 {
    gap: var(--space-0);
  }

  .c-stack--gap-1 {
    gap: var(--space-1);
  }

  .c-stack--gap-2 {
    gap: var(--space-2);
  }

  .c-stack--gap-3 {
    gap: var(--space-3);
  }

  .c-stack--gap-4 {
    gap: var(--space-4);
  }

  .c-stack--gap-5 {
    gap: var(--space-5);
  }

  .c-stack--gap-6 {
    gap: var(--space-6);
  }

  .c-stack--gap-7 {
    gap: var(--space-7);
  }

  .c-stack--gap-8 {
    gap: var(--space-8);
  }

  .c-stack--gap-9 {
    gap: var(--space-9);
  }

  .c-stack--gap-9b {
    gap: var(--space-9b);
  }

  .c-stack--gap-10 {
    gap: var(--space-10);
  }

  .c-stack--gap-12 {
    gap: var(--space-12);
  }

  .c-stack--gap-stack {
    gap: var(--d-stack);
  }

  .c-stack--align-start {
    align-items: flex-start;
  }

  .c-stack--align-center {
    align-items: center;
  }

  .c-stack--align-end {
    align-items: flex-end;
  }

  .c-stack--align-baseline {
    align-items: baseline;
  }

  .c-stack--align-stretch {
    align-items: stretch;
  }

  .c-stack--justify-start {
    justify-content: flex-start;
  }

  .c-stack--justify-center {
    justify-content: center;
  }

  .c-stack--justify-end {
    justify-content: flex-end;
  }

  .c-stack--justify-space-between {
    justify-content: space-between;
  }

  .c-stack--justify-space-around {
    justify-content: space-around;
  }

  .c-stack--justify-space-evenly {
    justify-content: space-evenly;
  }
</style>
