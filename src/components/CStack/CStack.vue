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
     * `vertical`, the default, puts the blocks one under another;
     * `horizontal` side by side. Bind it to switch on a phone:
     * `:direction="isMobile ? 'vertical' : 'horizontal'"`.
     */
    direction?: StackDirection;

    /**
     * The space between the blocks, a step of the spacing scale by its name:
     * `0` none, `1` 4 px, `2` 8, `3` 12, `4` 16, `5` 20, `6` 24, `7` 32, `8`
     * 40, `9` 56, `9b` 64, `10` 72, `12` 96 (`--space-*`). `stack`, the
     * default, follows the density (16 px in cozy, 10 in compact, 24 in
     * comfortable), as a form's fields do. Between wrapped lines too.
     */
    gap?: StackGap;

    /**
     * Where each block stands across the stack. In a column: `stretch`, the
     * default, makes every block as wide as the stack; `start`, `center` and
     * `end` keep each at its own width, at the left, the middle or the
     * right. In a row: the blocks line up at the top, the middle, the
     * bottom or on their first line of text (`baseline`), or `stretch` to
     * the tallest.
     */
    align?: StackAlign;

    /**
     * Where the blocks gather along the stack when it is longer than they
     * are: `start` (the default), `center`, `end`, or the free space shared
     * between them (`space-between`), also around them (`space-around`),
     * evenly (`space-evenly`). A column is longer than its blocks only when
     * it is given a height.
     */
    justify?: StackJustify;

    /**
     * Blocks that do not fit the row go to the next line, `gap` apart. A
     * column wraps only when it is given a height.
     */
    wrap?: boolean;

    /**
     * The element: `div` (the default), `section`, `header`, `footer`,
     * `nav`; `ul` or `ol` for a list, whose blocks are `li` (a `CStack` or a
     * `CSpace` with `tag="li"`), shown without bullets and still read as a
     * list; `li` for an item of one.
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
    /** The blocks, laid out without a wrapper around each. */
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
