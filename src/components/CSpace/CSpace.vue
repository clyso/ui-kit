<script setup lang="ts">
  import type { HTMLAttributes } from 'vue';
  import CStack from '../CStack/CStack.vue';
  import type {
    StackAlign,
    StackGap,
    StackJustify,
    StackTag,
  } from '../../types/stack';

  // Native attributes (`HTMLAttributes`) go to its `tag` element.
  interface Props extends /* @vue-ignore */ HTMLAttributes {
    /**
     * The space between the items, as a step of the spacing scale
     * (`--space-*`) by name. `2` (the default) is 8 px, as in the kit's own
     * rows of buttons; `1` is 4 px, for tags; `3` is 12 px, `4` is 16 px,
     * and so on. `stack` follows the density. The same space is used
     * between wrapped lines.
     */
    gap?: StackGap;

    /**
     * How the items line up vertically in the row. `center` (the default)
     * aligns their middles, so a button and a tag are level. `start` aligns
     * their tops. `end` aligns their bottoms, for example a button and
     * fields with labels above them. `baseline` aligns their first line of
     * text. `stretch` makes them as tall as the tallest item.
     */
    align?: StackAlign;

    /**
     * Where the items go in the row. `start` (the default), `center` and
     * `end` gather them on the left, in the middle or on the right; use
     * `end` for buttons on the right of what they act on. `space-between`
     * puts the first item on the left and the last on the right, for
     * example a heading and its button, or a toolbar's filters and its
     * button. `space-around` and `space-evenly` also share the free space
     * around the items.
     */
    justify?: StackJustify;

    /**
     * Items that do not fit move to the next line, with `gap` between the
     * lines, so a narrow column or a phone never scrolls sideways. `false`
     * keeps them on one line: they shrink as far as they can, and whatever
     * still does not fit sticks out past the end of the row.
     */
    wrap?: boolean;

    /**
     * The HTML element to render: `div` (the default), `nav` for a row of
     * links, `header`, `footer` or `section`. Use `ul` or `ol` for a list:
     * it is shown without bullets but is still read as a list, and its
     * items must be `li` elements. Use `li` for a row that is an item of a
     * list (for example, of a `CStack` with `tag="ul"`).
     */
    tag?: StackTag;
  }

  // A horizontal `CStack` with the defaults of a row of small items.
  withDefaults(defineProps<Props>(), {
    gap: '2',
    align: 'center',
    justify: 'start',
    wrap: true,
    tag: 'div',
  });

  defineSlots<{
    /** The items. Each child is laid out as it is, without a wrapper. */
    default?: () => unknown;
  }>();
</script>

<template>
  <CStack
    direction="horizontal"
    :gap="gap"
    :align="align"
    :justify="justify"
    :wrap="wrap"
    :tag="tag"
  >
    <slot></slot>
  </CStack>
</template>
